"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendBulkLoadsheddingAlert = exports.sendLoadsheddingAlert = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
exports.sendLoadsheddingAlert = functions.firestore
    .document('loadsheddingSchedules/{scheduleId}')
    .onWrite(async (change, context) => {
    var _a, _b, _c;
    const schedule = change.after.data();
    if (!schedule)
        return;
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
            `📅 Date: ${((_c = (_b = (_a = schedule.date) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a)) === null || _c === void 0 ? void 0 : _c.toDateString()) || 'Today'}\n` +
            `⏰ Time: ${startTime} - ${endTime}\n` +
            `📊 Stage: ${stage}\n\n` +
            `Prepare accordingly. Check the app for updates.`;
        const batch = db.batch();
        const fcmTokens = [];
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
            }
            catch (fcmError) {
                functions.logger.error('FCM send failed', fcmError);
            }
        }
    }
    catch (error) {
        functions.logger.error('Failed to send load-shedding alerts', error);
    }
});
exports.sendBulkLoadsheddingAlert = functions.https.onCall(async (data) => {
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
//# sourceMappingURL=loadSheddingAlert.js.map