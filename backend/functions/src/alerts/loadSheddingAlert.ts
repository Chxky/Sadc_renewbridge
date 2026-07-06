import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

export const sendLoadsheddingAlert = functions.firestore
  .document('loadsheddingSchedules/{scheduleId}')
  .onWrite(async (change, context) => {
    const schedule = change.after.data();
    if (!schedule) return;

    const { areaCode, utility, startTime, endTime, stage } = schedule;

    functions.logger.info(`Schedule updated for ${areaCode}`, {
      utility,
      startTime,
      endTime,
      stage,
    });

    try {
      const usersSnap = await db
        .collection('users')
        .where('areaCode', '==', areaCode)
        .get();

      if (usersSnap.empty) {
        functions.logger.info(`No users found for area ${areaCode}`);
        return;
      }

      const message = `🔌 Load-Shedding Alert: ${utility}\n\n` +
        `Your area (${areaCode}) has a scheduled outage:\n` +
        `📅 Date: ${schedule.date?.toDate?.()?.toDateString() || 'Today'}\n` +
        `⏰ Time: ${startTime} - ${endTime}\n` +
        `📊 Stage: ${stage}\n\n` +
        `Prepare accordingly. Check the app for updates.`;

      const batch = db.batch();
      const fcmTokens: string[] = [];

      usersSnap.docs.forEach((userDoc) => {
        const userId = userDoc.id;
        const userData = userDoc.data();

        const alertRef = db.collection('alerts').doc();
        batch.set(alertRef, {
          userId,
          message: `${utility} schedule update for ${areaCode}: ${startTime} - ${endTime} (Stage ${stage})`,
          type: 'loadshedding_reminder',
          read: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          data: {
            areaCode,
            utility,
            startTime,
            endTime,
            stage,
          },
        });

        if (userData.fcmToken) {
          fcmTokens.push(userData.fcmToken);
        }
      });

      await batch.commit();
      functions.logger.info(`Alerts created for ${usersSnap.size} users in ${areaCode}`);

      if (fcmTokens.length > 0) {
        const fcmMessage = {
          notification: {
            title: `⚡ Load-Shedding: ${areaCode}`,
            body: `Stage ${stage} outage ${startTime}-${endTime}. Check app for details.`,
          },
          tokens: fcmTokens,
        };

        try {
          await admin.messaging().sendEachForMulticast(fcmMessage);
          functions.logger.info(`FCM sent to ${fcmTokens.length} devices`);
        } catch (fcmError) {
          functions.logger.error('FCM send failed', fcmError);
        }
      }
    } catch (error) {
      functions.logger.error('Failed to send load-shedding alerts', error);
    }
  });

export const sendBulkLoadsheddingAlert = functions.https.onCall(async (data) => {
  const { areaCode, customMessage } = data;

  if (!areaCode) {
    throw new functions.https.HttpsError('invalid-argument', 'areaCode is required');
  }

  const usersSnap = await db
    .collection('users')
    .where('areaCode', '==', areaCode)
    .get();

  const batch = db.batch();
  usersSnap.docs.forEach((userDoc) => {
    const alertRef = db.collection('alerts').doc();
    batch.set(alertRef, {
      userId: userDoc.id,
      message: customMessage || `Important update for ${areaCode}. Check the app.`,
      type: 'loadshedding_reminder',
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      data: { areaCode },
    });
  });

  await batch.commit();
  return { affected: usersSnap.size };
});
