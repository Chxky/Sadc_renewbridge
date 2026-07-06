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
exports.detectAnomalies = exports.predictLoad = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
function linearRegression(x, y) {
    const n = x.length;
    if (n < 2)
        return { slope: 0, intercept: 0, r2: 0 };
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    const ssRes = y.reduce((sum, yi, i) => {
        const pred = slope * x[i] + intercept;
        return sum + (yi - pred) ** 2;
    }, 0);
    const ssTot = y.reduce((sum, yi) => sum + (yi - sumY / n) ** 2, 0);
    const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;
    return { slope, intercept, r2 };
}
exports.predictLoad = functions.https.onCall(async (data) => {
    const { areaCode, daysAhead = 7 } = data;
    try {
        let query = db
            .collection('loadsheddingSchedules')
            .orderBy('date', 'asc');
        if (areaCode) {
            query = query.where('areaCode', '==', areaCode);
        }
        const snap = await query.get();
        if (snap.empty) {
            return {
                prediction: null,
                confidence: 0,
                message: 'Insufficient historical data for prediction',
                dataPoints: 0,
            };
        }
        const schedulesByDay = new Map();
        snap.docs.forEach((doc) => {
            var _a, _b;
            const data = doc.data();
            const date = (_b = (_a = data.date) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a);
            if (date) {
                const key = date.toISOString().substring(0, 10);
                schedulesByDay.set(key, (schedulesByDay.get(key) || 0) + 1);
            }
        });
        const sortedDates = Array.from(schedulesByDay.keys()).sort();
        const x = [];
        const y = [];
        sortedDates.forEach((date, index) => {
            x.push(index);
            y.push(schedulesByDay.get(date) || 0);
        });
        if (x.length < 3) {
            return {
                prediction: null,
                confidence: 0,
                message: 'Need at least 3 data points for prediction',
                dataPoints: x.length,
            };
        }
        const { slope, intercept, r2 } = linearRegression(x, y);
        const predictions = [];
        const lastIndex = x[x.length - 1];
        for (let i = 1; i <= daysAhead; i++) {
            const nextIndex = lastIndex + i;
            const predictedValue = slope * nextIndex + intercept;
            const probability = Math.min(Math.max(predictedValue / Math.max(...y, 1), 0), 1);
            const nextDate = new Date();
            nextDate.setDate(nextDate.getDate() + i);
            const dateStr = nextDate.toISOString().substring(0, 10);
            predictions.push({
                date: dateStr,
                predictedSchedules: Math.round(Math.max(predictedValue, 0)),
                probability: Math.round(probability * 100) / 100,
            });
        }
        return {
            prediction: predictions,
            confidence: Math.round(r2 * 100) / 100,
            modelMetrics: {
                slope: Math.round(slope * 1000) / 1000,
                intercept: Math.round(intercept * 100) / 100,
                r2: Math.round(r2 * 100) / 100,
            },
            dataPoints: x.length,
            areaCode: areaCode || 'all',
            generatedAt: new Date().toISOString(),
        };
    }
    catch (error) {
        functions.logger.error('Prediction failed', error);
        throw new functions.https.HttpsError('internal', 'Failed to generate load prediction');
    }
});
exports.detectAnomalies = functions.https.onCall(async (data) => {
    const { facilityId, lookbackDays = 7 } = data;
    try {
        const sinceDate = new Date();
        sinceDate.setDate(sinceDate.getDate() - lookbackDays);
        let query = db
            .collection('facilityStatusLogs')
            .where('timestamp', '>=', sinceDate)
            .orderBy('timestamp', 'desc');
        if (facilityId) {
            query = query.where('facilityId', '==', facilityId);
        }
        const snap = await query.get();
        if (snap.empty) {
            return { anomalies: [], message: 'No recent status changes to analyze' };
        }
        const logs = snap.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
        const statusChangesByFacility = new Map();
        const criticalTransitions = [];
        logs.forEach((log) => {
            var _a, _b, _c;
            const fid = log.facilityId || 'unknown';
            statusChangesByFacility.set(fid, (statusChangesByFacility.get(fid) || 0) + 1);
            if (log.newStatus === 'critical_fuel_low') {
                criticalTransitions.push({
                    facilityId: fid,
                    timestamp: (_c = (_b = (_a = log.timestamp) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a)) === null || _c === void 0 ? void 0 : _c.toISOString(),
                    previousStatus: log.oldStatus,
                });
            }
        });
        const anomalies = [];
        statusChangesByFacility.forEach((changes, fid) => {
            const avgChanges = changes / lookbackDays;
            if (avgChanges > 3) {
                anomalies.push({
                    type: 'frequent_status_changes',
                    facilityId: fid,
                    changesInDays: changes,
                    averagePerDay: Math.round(avgChanges * 10) / 10,
                    severity: avgChanges > 5 ? 'high' : 'medium',
                });
            }
        });
        criticalTransitions.forEach((t) => {
            if (t.previousStatus === 'critical_fuel_low' && t.previousStatus === t.previousStatus) {
                anomalies.push({
                    type: 'repeated_critical',
                    facilityId: t.facilityId,
                    timestamp: t.timestamp,
                    severity: 'high',
                });
            }
        });
        return {
            anomalies,
            totalLogsAnalyzed: logs.length,
            uniqueFacilities: statusChangesByFacility.size,
            criticalEvents: criticalTransitions.length,
        };
    }
    catch (error) {
        functions.logger.error('Anomaly detection failed', error);
        throw new functions.https.HttpsError('internal', 'Failed to run anomaly detection');
    }
});
//# sourceMappingURL=predictLoad.js.map