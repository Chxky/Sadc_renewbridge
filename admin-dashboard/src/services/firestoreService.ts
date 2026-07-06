import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  serverTimestamp,
  writeBatch,
  onSnapshot,
  DocumentData,
  Unsubscribe,
  GeoPoint,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import {
  User,
  LoadSheddingSchedule,
  SolarInstaller,
  CriticalFacility,
  Alert,
  FacilityStatusLog,
  DashboardStats,
  BackupStatus,
} from '../types';

const COLLECTIONS = {
  users: 'users',
  schedules: 'loadsheddingSchedules',
  installers: 'solarInstallers',
  facilities: 'criticalFacilities',
  statusLogs: 'facilityStatusLogs',
  alerts: 'alerts',
} as const;

export const firestoreService = {
  subscribeToCollection<T>(
    collectionName: string,
    callback: (data: T[]) => void,
    constraints?: { field: string; operator: any; value: any }[]
  ): Unsubscribe {
    let q = collection(db, collectionName);
    if (constraints) {
      for (const c of constraints) {
        q = query(q, where(c.field, c.operator, c.value)) as any;
      }
    }
    return onSnapshot(q as any, (snapshot: any) => {
      const data = snapshot.docs.map((d: any) => ({
        ...d.data(),
        id: d.id,
      })) as unknown as T[];
      callback(data);
    });
  },

  async getDocument<T>(collectionName: string, docId: string): Promise<T | null> {
    const snap = await getDoc(doc(db, collectionName, docId));
    return snap.exists() ? ({ ...snap.data(), id: snap.id } as unknown as T) : null;
  },

  async addDocument(collectionName: string, data: any): Promise<string> {
    const docRef = await addDoc(collection(db, collectionName), data);
    return docRef.id;
  },

  async updateDocument(collectionName: string, docId: string, data: any) {
    await updateDoc(doc(db, collectionName, docId), data);
  },

  async deleteDocument(collectionName: string, docId: string) {
    await deleteDoc(doc(db, collectionName, docId));
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const [usersSnap, facilitiesSnap, installersSnap, schedulesSnap, alertsSnap] =
      await Promise.all([
        getDocs(collection(db, COLLECTIONS.users)),
        getDocs(collection(db, COLLECTIONS.facilities)),
        getDocs(collection(db, COLLECTIONS.installers)),
        getDocs(collection(db, COLLECTIONS.schedules)),
        getDocs(
          query(
            collection(db, COLLECTIONS.alerts),
            where('read', '==', false)
          )
        ),
      ]);

    const criticalCount = facilitiesSnap.docs.filter(
      (d) => d.data().backupStatus === 'critical_fuel_low'
    ).length;
    const verifiedCount = installersSnap.docs.filter(
      (d) => d.data().verified === true
    ).length;

    return {
      totalUsers: usersSnap.docs.length,
      totalFacilities: facilitiesSnap.docs.length,
      criticalFacilities: criticalCount,
      totalInstallers: installersSnap.docs.length,
      verifiedInstallers: verifiedCount,
      totalSchedules: schedulesSnap.docs.length,
      activeAlerts: alertsSnap.docs.length,
    };
  },

  async addSchedule(data: Omit<LoadSheddingSchedule, 'scheduleId' | 'lastUpdated'>) {
    return addDoc(collection(db, COLLECTIONS.schedules), {
      ...data,
      date: Timestamp.fromDate(data.date),
      lastUpdated: serverTimestamp(),
      source: 'manual',
    });
  },

  async updateSchedule(scheduleId: string, data: Partial<LoadSheddingSchedule>) {
    await updateDoc(doc(db, COLLECTIONS.schedules, scheduleId), {
      ...data,
      date: data.date ? Timestamp.fromDate(data.date) : undefined,
      lastUpdated: serverTimestamp(),
    });
  },

  async addInstaller(data: Omit<SolarInstaller, 'installerId'>) {
    return addDoc(collection(db, COLLECTIONS.installers), {
      ...data,
      quoteRequests: 0,
    });
  },

  async updateInstaller(installerId: string, data: Partial<SolarInstaller>) {
    await updateDoc(doc(db, COLLECTIONS.installers, installerId), data);
  },

  async addFacility(data: CriticalFacility) {
    const { location, ...rest } = data;
    return addDoc(collection(db, COLLECTIONS.facilities), {
      ...rest,
      location: new GeoPoint(location.latitude, location.longitude),
    });
  },

  async updateFacilityStatus(
    facilityId: string,
    status: BackupStatus,
    userId: string,
    fuelLevel?: number,
    batteryLevel?: number
  ) {
    const facilityRef = doc(db, COLLECTIONS.facilities, facilityId);
    const oldDoc = await getDoc(facilityRef);
    const oldStatus = oldDoc.data()?.backupStatus || 'unknown';

    const batch = writeBatch(db);
    batch.update(facilityRef, {
      backupStatus: status,
      lastReportedBy: userId,
      lastReportedTime: serverTimestamp(),
      ...(fuelLevel !== undefined && { fuelLevel }),
      ...(batteryLevel !== undefined && { batteryLevel }),
    });

    const logRef = doc(collection(db, COLLECTIONS.statusLogs));
    batch.set(logRef, {
      facilityId,
      oldStatus,
      newStatus: status,
      changedBy: userId,
      timestamp: serverTimestamp(),
    });

    await batch.commit();

    if (status === 'critical_fuel_low') {
      await this.generateCriticalAlert(facilityId);
    }
  },

  async generateCriticalAlert(facilityId: string) {
    const facility = await getDoc(doc(db, COLLECTIONS.facilities, facilityId));
    if (!facility.exists()) return;

    const name = facility.data().name;
    const officersSnap = await getDocs(
      query(
        collection(db, COLLECTIONS.users),
        where('role', 'in', ['field_officer', 'admin'])
      )
    );

    const batch = writeBatch(db);
    officersSnap.docs.forEach((userDoc) => {
      const alertRef = doc(collection(db, COLLECTIONS.alerts));
      batch.set(alertRef, {
        userId: userDoc.id,
        message: `CRITICAL: ${name} has fuel low status`,
        type: 'critical_facility',
        read: false,
        createdAt: serverTimestamp(),
        data: { facilityId },
      });
    });
    await batch.commit();
  },

  async getFacilitiesGeoJson() {
    const snapshot = await getDocs(collection(db, COLLECTIONS.facilities));
    const features = snapshot.docs.map((doc) => {
      const data = doc.data();
      const location = data.location as GeoPoint;
      return {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [location.longitude, location.latitude],
        },
        properties: {
          id: doc.id,
          name: data.name,
          type: data.type,
          backupStatus: data.backupStatus,
        },
      };
    });
    return {
      type: 'FeatureCollection',
      features,
    };
  },

  async getSchedulesByArea(areaCode: string): Promise<LoadSheddingSchedule[]> {
    const q = query(
      collection(db, COLLECTIONS.schedules),
      where('areaCode', '==', areaCode),
      orderBy('date', 'desc'),
      limit(7)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        scheduleId: doc.id,
        utility: data.utility,
        areaCode: data.areaCode,
        date: (data.date as Timestamp).toDate(),
        startTime: data.startTime,
        endTime: data.endTime,
        stage: data.stage,
        source: data.source,
        lastUpdated: (data.lastUpdated as Timestamp).toDate(),
      } as LoadSheddingSchedule;
    });
  },
};
