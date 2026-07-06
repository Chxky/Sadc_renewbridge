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
exports.markAlertRead = exports.getSchedulesByArea = exports.getDashboardStats = exports.getFacilitiesMap = exports.syncZescoSchedules = exports.syncEskomSchedules = exports.weeklyAlertCleanup = exports.dailyAnomalyScan = exports.listUsers = exports.setUserRole = exports.seedDemoData = exports.detectAnomalies = exports.predictLoad = exports.getInstallerQuotes = exports.requestSolarQuote = exports.getFacilityStatusHistory = exports.reportFacilityStatus = exports.sendBulkLoadsheddingAlert = exports.sendLoadsheddingAlert = exports.sendWhatsAppMessage = exports.handleWhatsApp = exports.simulateUssd = exports.handleUSSD = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
admin.initializeApp();
const db = admin.firestore();
var handler_1 = require("./ussd/handler");
Object.defineProperty(exports, "handleUSSD", { enumerable: true, get: function () { return handler_1.handleUSSD; } });
Object.defineProperty(exports, "simulateUssd", { enumerable: true, get: function () { return handler_1.simulateUssd; } });
var bot_1 = require("./whatsapp/bot");
Object.defineProperty(exports, "handleWhatsApp", { enumerable: true, get: function () { return bot_1.handleWhatsApp; } });
Object.defineProperty(exports, "sendWhatsAppMessage", { enumerable: true, get: function () { return bot_1.sendWhatsAppMessage; } });
var loadSheddingAlert_1 = require("./alerts/loadSheddingAlert");
Object.defineProperty(exports, "sendLoadsheddingAlert", { enumerable: true, get: function () { return loadSheddingAlert_1.sendLoadsheddingAlert; } });
Object.defineProperty(exports, "sendBulkLoadsheddingAlert", { enumerable: true, get: function () { return loadSheddingAlert_1.sendBulkLoadsheddingAlert; } });
var reportStatus_1 = require("./facilities/reportStatus");
Object.defineProperty(exports, "reportFacilityStatus", { enumerable: true, get: function () { return reportStatus_1.reportFacilityStatus; } });
Object.defineProperty(exports, "getFacilityStatusHistory", { enumerable: true, get: function () { return reportStatus_1.getFacilityStatusHistory; } });
var requestQuote_1 = require("./marketplace/requestQuote");
Object.defineProperty(exports, "requestSolarQuote", { enumerable: true, get: function () { return requestQuote_1.requestSolarQuote; } });
Object.defineProperty(exports, "getInstallerQuotes", { enumerable: true, get: function () { return requestQuote_1.getInstallerQuotes; } });
var predictLoad_1 = require("./ai/predictLoad");
Object.defineProperty(exports, "predictLoad", { enumerable: true, get: function () { return predictLoad_1.predictLoad; } });
Object.defineProperty(exports, "detectAnomalies", { enumerable: true, get: function () { return predictLoad_1.detectAnomalies; } });
var seedDemoData_1 = require("./admin/seedDemoData");
Object.defineProperty(exports, "seedDemoData", { enumerable: true, get: function () { return seedDemoData_1.seedDemoData; } });
var setUserRole_1 = require("./auth/setUserRole");
Object.defineProperty(exports, "setUserRole", { enumerable: true, get: function () { return setUserRole_1.setUserRole; } });
Object.defineProperty(exports, "listUsers", { enumerable: true, get: function () { return setUserRole_1.listUsers; } });
var scheduledTasks_1 = require("./admin/scheduledTasks");
Object.defineProperty(exports, "dailyAnomalyScan", { enumerable: true, get: function () { return scheduledTasks_1.dailyAnomalyScan; } });
Object.defineProperty(exports, "weeklyAlertCleanup", { enumerable: true, get: function () { return scheduledTasks_1.weeklyAlertCleanup; } });
var eskom_se_push_1 = require("./adapters/eskom_se_push");
Object.defineProperty(exports, "syncEskomSchedules", { enumerable: true, get: function () { return eskom_se_push_1.syncEskomSchedules; } });
var zesco_feed_1 = require("./adapters/zesco_feed");
Object.defineProperty(exports, "syncZescoSchedules", { enumerable: true, get: function () { return zesco_feed_1.syncZescoSchedules; } });
exports.getFacilitiesMap = functions.https.onCall(async () => {
    const facilities = await db.collection('criticalFacilities').get();
    const features = facilities.docs.map((doc) => {
        var _a, _b, _c;
        const data = doc.data();
        const location = data.location;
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
                lastReportedTime: (_c = (_b = (_a = data.lastReportedTime) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a)) === null || _c === void 0 ? void 0 : _c.toISOString(),
            },
        };
    });
    return {
        type: 'FeatureCollection',
        features,
    };
});
exports.getDashboardStats = functions.https.onCall(async () => {
    const [usersSnap, facilitiesSnap, installersSnap, schedulesSnap, unreadAlertsSnap,] = await Promise.all([
        db.collection('users').get(),
        db.collection('criticalFacilities').get(),
        db.collection('solarInstallers').get(),
        db.collection('loadsheddingSchedules').get(),
        db.collection('alerts').where('read', '==', false).get(),
    ]);
    return {
        totalUsers: usersSnap.size,
        totalFacilities: facilitiesSnap.size,
        criticalFacilities: facilitiesSnap.docs.filter((d) => d.data().backupStatus === 'critical_fuel_low').length,
        totalInstallers: installersSnap.size,
        verifiedInstallers: installersSnap.docs.filter((d) => d.data().verified === true).length,
        totalSchedules: schedulesSnap.size,
        activeAlerts: unreadAlertsSnap.size,
    };
});
exports.getSchedulesByArea = functions.https.onCall(async (data) => {
    const { areaCode } = data;
    if (!areaCode)
        throw new functions.https.HttpsError('invalid-argument', 'areaCode required');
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
exports.markAlertRead = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
    }
    const { alertId } = data;
    if (!alertId)
        throw new functions.https.HttpsError('invalid-argument', 'alertId required');
    await db.collection('alerts').doc(alertId).update({ read: true });
    return { success: true };
});
//# sourceMappingURL=index.js.map