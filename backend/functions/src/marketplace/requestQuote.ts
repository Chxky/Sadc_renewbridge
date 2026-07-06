import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

export const requestSolarQuote = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
  }

  const { installerId, userName, userPhone, area, message } = data;

  if (!installerId) {
    throw new functions.https.HttpsError('invalid-argument', 'installerId is required');
  }

  const installerDoc = await db.collection('solarInstallers').doc(installerId).get();

  if (!installerDoc.exists) {
    throw new functions.https.HttpsError('not-found', 'Installer not found');
  }

  const installer = installerDoc.data()!;

  await db.collection('solarInstallers').doc(installerId).update({
    quoteRequests: admin.firestore.FieldValue.increment(1),
  });

  const quoteRef = await db.collection('solarQuotes').add({
    installerId,
    userId: context.auth.uid,
    userName: userName || '',
    userPhone: userPhone || context.auth.token.phone_number || '',
    area: area || '',
    message: message || '',
    status: 'pending',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  const alertRef = db.collection('alerts').doc();
  await alertRef.set({
    userId: installerId,
    message: `New quote request from ${userName || 'a user'} in ${area || 'your area'}`,
    type: 'marketplace_quote',
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    data: {
      quoteId: quoteRef.id,
      userName,
      userPhone,
      area,
    },
  });

  return {
    success: true,
    quoteId: quoteRef.id,
    installerName: installer.companyName,
    installerPhone: installer.phone,
  };
});

export const getInstallerQuotes = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
  }

  const { installerId } = data;

  let query: admin.firestore.Query = db.collection('solarQuotes').orderBy('createdAt', 'desc');

  if (installerId) {
    query = query.where('installerId', '==', installerId);
  } else {
    query = query.where('userId', '==', context.auth.uid);
  }

  const snap = await query.limit(50).get();
  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
});
