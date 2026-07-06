import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

export const reportFacilityStatus = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
  }

  const { facilityId, status, fuelLevel, batteryLevel } = data;

  if (!facilityId || !status) {
    throw new functions.https.HttpsError('invalid-argument', 'facilityId and status are required');
  }

  const validStatuses = ['grid_up', 'on_generator', 'on_battery', 'unknown', 'critical_fuel_low'];
  if (!validStatuses.includes(status)) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      `Status must be one of: ${validStatuses.join(', ')}`
    );
  }

  const facilityRef = db.collection('criticalFacilities').doc(facilityId);
  const facilityDoc = await facilityRef.get();

  if (!facilityDoc.exists) {
    throw new functions.https.HttpsError('not-found', 'Facility not found');
  }

  const oldStatus = facilityDoc.data()?.backupStatus || 'unknown';
  const userId = context.auth.uid;

  await db.runTransaction(async (transaction) => {
    transaction.update(facilityRef, {
      backupStatus: status,
      lastReportedBy: userId,
      lastReportedTime: admin.firestore.FieldValue.serverTimestamp(),
      ...(fuelLevel !== undefined && { fuelLevel }),
      ...(batteryLevel !== undefined && { batteryLevel }),
    });

    transaction.set(
      db.collection('facilityStatusLogs').doc(),
      {
        facilityId,
        oldStatus,
        newStatus: status,
        changedBy: userId,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      }
    );
  });

  if (status === 'critical_fuel_low') {
    const name = facilityDoc.data()?.name || 'Unknown facility';

    const usersSnap = await db
      .collection('users')
      .where('role', 'in', ['field_officer', 'admin'])
      .get();

    const batch = db.batch();
    usersSnap.docs.forEach((userDoc) => {
      const alertRef = db.collection('alerts').doc();
      batch.set(alertRef, {
        userId: userDoc.id,
        message: `CRITICAL: ${name} has fuel low status (reported by ${userId})`,
        type: 'critical_facility',
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        data: { facilityId },
      });
    });
    await batch.commit();
  }

  return {
    success: true,
    facilityId,
    oldStatus,
    newStatus: status,
  };
});

export const getFacilityStatusHistory = functions.https.onCall(async (data) => {
  const { facilityId } = data;

  if (!facilityId) {
    throw new functions.https.HttpsError('invalid-argument', 'facilityId is required');
  }

  const logsSnap = await db
    .collection('facilityStatusLogs')
    .where('facilityId', '==', facilityId)
    .orderBy('timestamp', 'desc')
    .limit(50)
    .get();

  return logsSnap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    timestamp: doc.data().timestamp?.toDate?.()?.toISOString(),
  }));
});
