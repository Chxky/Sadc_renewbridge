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
exports.syncZescoSchedules = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
// This is a stub for a ZESCO (Zambia) data scraper/connector.
exports.syncZescoSchedules = functions.pubsub
    .schedule('every 2 hours')
    .onRun(async (context) => {
    console.log('Fetching latest schedules from ZESCO feeds...');
    // TODO: Implement actual scraper or API integration for ZESCO
    const mockData = [
        {
            utility: 'ZESCO (Zambia)',
            areaCode: 'Lusaka-Central',
            startTime: '08:00',
            endTime: '14:00',
            stage: 1,
        },
        {
            utility: 'ZESCO (Zambia)',
            areaCode: 'Ndola',
            startTime: '14:00',
            endTime: '20:00',
            stage: 1,
        }
    ];
    const db = admin.firestore();
    const batch = db.batch();
    for (const schedule of mockData) {
        const ref = db.collection('loadsheddingSchedules').doc();
        batch.set(ref, {
            ...schedule,
            date: admin.firestore.Timestamp.now(),
            source: 'scraper_zesco',
            lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
        });
    }
    await batch.commit();
    console.log('ZESCO schedules synced successfully.');
    return null;
});
//# sourceMappingURL=zesco_feed.js.map