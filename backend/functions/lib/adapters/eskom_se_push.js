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
exports.syncEskomSchedules = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
// This is a stub for the Eskom Se Push API integration.
// Documentation: https://documenter.getpostman.com/view/1296288/UzQuNk3E
exports.syncEskomSchedules = functions.pubsub
    .schedule('every 1 hours')
    .onRun(async (context) => {
    console.log('Fetching latest schedules from Eskom Se Push API...');
    // TODO: Replace with actual HTTP call to Eskom API
    // const response = await axios.get('https://developer.sepush.co.za/business/2.0/area', { headers: { token: 'API_KEY' } });
    const mockData = [
        {
            utility: 'Eskom (South Africa)',
            areaCode: 'Johannesburg-CBD',
            startTime: '10:00',
            endTime: '12:30',
            stage: 4,
        },
        {
            utility: 'Eskom (South Africa)',
            areaCode: 'Cape-Town-CBD',
            startTime: '14:00',
            endTime: '16:30',
            stage: 2,
        }
    ];
    const db = admin.firestore();
    const batch = db.batch();
    for (const schedule of mockData) {
        const ref = db.collection('loadsheddingSchedules').doc();
        batch.set(ref, {
            ...schedule,
            date: admin.firestore.Timestamp.now(),
            source: 'api_eskom',
            lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
        });
    }
    await batch.commit();
    console.log('Eskom schedules synced successfully.');
    return null;
});
//# sourceMappingURL=eskom_se_push.js.map