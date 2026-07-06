import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

/**
 * Admin-only: Set a user's role (citizen, field_officer, admin).
 */
export const setUserRole = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
  }

  // Verify caller is admin
  const callerDoc = await db.collection('users').doc(context.auth.uid).get();
  if (!callerDoc.exists || callerDoc.data()?.role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can set roles');
  }

  const { uid, role } = data;
  if (!uid || !role) {
    throw new functions.https.HttpsError('invalid-argument', 'uid and role are required');
  }

  const validRoles = ['citizen', 'field_officer', 'admin'];
  if (!validRoles.includes(role)) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      `Role must be one of: ${validRoles.join(', ')}`
    );
  }

  await db.collection('users').doc(uid).update({ role });

  // Set custom claims for future use
  await admin.auth().setCustomUserClaims(uid, { role });

  return { success: true, uid, role };
});

/**
 * Admin-only: List all users with pagination.
 */
export const listUsers = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
  }

  const callerDoc = await db.collection('users').doc(context.auth.uid).get();
  if (!callerDoc.exists || callerDoc.data()?.role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can list users');
  }

  const { pageSize = 50, lastUid } = data;

  let query: admin.firestore.Query = db
    .collection('users')
    .orderBy('uid')
    .limit(pageSize);

  if (lastUid) {
    query = query.startAfter(lastUid);
  }

  const snap = await query.get();
  const users = snap.docs.map((doc) => ({
    uid: doc.id,
    ...doc.data(),
  }));

  return {
    users,
    hasMore: users.length === pageSize,
  };
});
