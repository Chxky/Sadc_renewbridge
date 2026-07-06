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
exports.weeklyAlertCleanup = exports.dailyAnomalyScan = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
/**
 * Scheduled: Run anomaly detection daily at 6 AM UTC.
 * Scans facility status logs for anomalies and creates alerts for admins.
 */
exports.dailyAnomalyScan = functions.pubsub
    .schedule('every 24 hours')
    .timeZone('Africa/Harare')
    .onRun(async () => {
    functions.logger.info('Running daily anomaly scan');
    try {
        const sinceDate = new Date();
        sinceDate.setDate(sinceDate.getDate() - 1);
        const snap = await db
            .collection('facilityStatusLogs')
            .where('timestamp', '>=', sinceDate)
            .orderBy('timestamp', 'desc')
            .get();
        if (snap.empty) {
            functions.logger.info('No status changes in the last 24 hours');
            return;
        }
        const statusChangesByFacility = new Map();
        snap.docs.forEach((doc) => {
            const data = doc.data();
            const fid = data.facilityId || 'unknown';
            statusChangesByFacility.set(fid, (statusChangesByFacility.get(fid) || 0) + 1);
        });
        const anomalies = [];
        statusChangesByFacility.forEach((changes, fid) => {
            if (changes > 5) {
                anomalies.push(`Facility ${fid} had ${changes} status changes in 24h`);
            }
        });
        if (anomalies.length > 0) {
            const adminsSnap = await db
                .collection('users')
                .where('role', '==', 'admin')
                .get();
            const batch = db.batch();
            adminsSnap.docs.forEach((adminDoc) => {
                const alertRef = db.collection('alerts').doc();
                batch.set(alertRef, {
                    userId: adminDoc.id,
                    message: `AI Alert: ${anomalies.length} anomalous facility detected. ${anomalies[0]}`,
                    type: 'anomaly_detected',
                    read: false,
                    createdAt: admin.firestore.FieldValue.serverTimestamp(),
                    data: { anomalies },
                });
            });
            await batch.commit();
            functions.logger.info(`Created anomaly alerts for ${anomalies.length} anomalies`);
        }
    }
    catch (error) {
        functions.logger.error('Daily anomaly scan failed', error);
    }
});
/**
 * Scheduled: Clean up alerts older than 30 days weekly.
 */
exports.weeklyAlertCleanup = functions.pubsub
    .schedule('every saturday')
    .timeZone('Africa/Harare')
    .onRun(async () => {
    functions.logger.info('Running weekly alert cleanup');
    try {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - 30);
        const staleSnap = await db
            .collection('alerts')
            .where('createdAt', '<', cutoffDate)
            .where('read', '==', true)
            .limit(500)
            .get();
        if (staleSnap.empty) {
            functions.logger.info('No stale alerts to clean up');
            return;
        }
        const batch = db.batch();
        staleSnap.docs.forEach((doc) => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        functions.logger.info(`Deleted ${staleSnap.size} stale alerts`);
    }
    catch (error) {
        functions.logger.error('Alert cleanup failed', error);
    }
});
//# sourceMappingURL=scheduledTasks.js.map