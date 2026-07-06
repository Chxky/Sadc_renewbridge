import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

export { handleUSSD, simulateUssd } from './ussd/handler';
export { handleWhatsApp, sendWhatsAppMessage } from './whatsapp/bot';
export { sendLoadsheddingAlert, sendBulkLoadsheddingAlert } from './alerts/loadSheddingAlert';
export { reportFacilityStatus, getFacilityStatusHistory } from './facilities/reportStatus';
export { requestSolarQuote, getInstallerQuotes } from './marketplace/requestQuote';
export { predictLoad, detectAnomalies } from './ai/predictLoad';
export { seedDemoData } from './admin/seedDemoData';
export { setUserRole, listUsers } from './auth/setUserRole';
export { dailyAnomalyScan, weeklyAlertCleanup } from './admin/scheduledTasks';
export { syncEskomSchedules } from './adapters/eskom_se_push';
export { syncZescoSchedules } from './adapters/zesco_feed';

export const getFacilitiesMap = functions.https.onCall(async () => {
  const facilities = await db.collection('criticalFacilities').get();
  const features = facilities.docs.map((doc) => {
    const data = doc.data();
    const location = data.location as admin.firestore.GeoPoint;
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
        fuelLevel: data.fuelLevel,
        batteryLevel: data.batteryLevel,
        lastReportedTime: data.lastReportedTime?.toDate?.()?.toISOString(),
      },
    };
  });

  return {
    type: 'FeatureCollection',
    features,
  };
});

export const getDashboardStats = functions.https.onCall(async () => {
  const [
    usersSnap,
    facilitiesSnap,
    installersSnap,
    schedulesSnap,
    unreadAlertsSnap,
  ] = await Promise.all([
    db.collection('users').get(),
    db.collection('criticalFacilities').get(),
    db.collection('solarInstallers').get(),
    db.collection('loadsheddingSchedules').get(),
    db.collection('alerts').where('read', '==', false).get(),
  ]);

  return {
    totalUsers: usersSnap.size,
    totalFacilities: facilitiesSnap.size,
    criticalFacilities: facilitiesSnap.docs.filter(
      (d) => d.data().backupStatus === 'critical_fuel_low'
    ).length,
    totalInstallers: installersSnap.size,
    verifiedInstallers: installersSnap.docs.filter(
      (d) => d.data().verified === true
    ).length,
    totalSchedules: schedulesSnap.size,
    activeAlerts: unreadAlertsSnap.size,
  };
});

export const getSchedulesByArea = functions.https.onCall(async (data) => {
  const { areaCode } = data;
  if (!areaCode) throw new functions.https.HttpsError('invalid-argument', 'areaCode required');

  const snap = await db
    .collection('loadsheddingSchedules')
    .where('areaCode', '==', areaCode)
    .orderBy('date', 'desc')
    .limit(7)
    .get();

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
});

export const markAlertRead = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
  }
  const { alertId } = data;
  if (!alertId) throw new functions.https.HttpsError('invalid-argument', 'alertId required');

  await db.collection('alerts').doc(alertId).update({ read: true });
  return { success: true };
});
