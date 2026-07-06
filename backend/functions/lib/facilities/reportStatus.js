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
exports.getFacilityStatusHistory = exports.reportFacilityStatus = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
exports.reportFacilityStatus = functions.https.onCall(async (data, context) => {
    var _a, _b;
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
    }
    const { facilityId, status, fuelLevel, batteryLevel } = data;
    if (!facilityId || !status) {
        throw new functions.https.HttpsError('invalid-argument', 'facilityId and status are required');
    }
    const validStatuses = ['grid_up', 'on_generator', 'on_battery', 'unknown', 'critical_fuel_low'];
    if (!validStatuses.includes(status)) {
        throw new functions.https.HttpsError('invalid-argument', `Status must be one of: ${validStatuses.join(', ')}`);
    }
    const facilityRef = db.collection('criticalFacilities').doc(facilityId);
    const facilityDoc = await facilityRef.get();
    if (!facilityDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'Facility not found');
    }
    const oldStatus = ((_a = facilityDoc.data()) === null || _a === void 0 ? void 0 : _a.backupStatus) || 'unknown';
    const userId = context.auth.uid;
    await db.runTransaction(async (transaction) => {
        transaction.update(facilityRef, {
            backupStatus: status,
            lastReportedBy: userId,
            lastReportedTime: admin.firestore.FieldValue.serverTimestamp(),
            ...(fuelLevel !== undefined && { fuelLevel }),
            ...(batteryLevel !== undefined && { batteryLevel }),
        });
        transaction.set(db.collection('facilityStatusLogs').doc(), {
            facilityId,
            oldStatus,
            newStatus: status,
            changedBy: userId,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
        });
    });
    if (status === 'critical_fuel_low') {
        const name = ((_b = facilityDoc.data()) === null || _b === void 0 ? void 0 : _b.name) || 'Unknown facility';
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
exports.getFacilityStatusHistory = functions.https.onCall(async (data) => {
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
    return logsSnap.docs.map((doc) => {
        var _a, _b, _c;
        return ({
            id: doc.id,
            ...doc.data(),
            timestamp: (_c = (_b = (_a = doc.data().timestamp) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a)) === null || _c === void 0 ? void 0 : _c.toISOString(),
        });
    });
});
//# sourceMappingURL=reportStatus.js.map