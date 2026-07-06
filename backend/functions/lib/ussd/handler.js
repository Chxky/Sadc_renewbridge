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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.simulateUssd = exports.handleUSSD = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const axios_1 = __importDefault(require("axios"));
const db = admin.firestore();
async function sendSms(phoneNumber, message) {
    var _a, _b;
    const atsApiKey = ((_a = functions.config().ats) === null || _a === void 0 ? void 0 : _a.api_key) || process.env.ATS_API_KEY || '';
    const atsUsername = ((_b = functions.config().ats) === null || _b === void 0 ? void 0 : _b.username) || process.env.ATS_USERNAME || '';
    if (!atsApiKey || !atsUsername) {
        functions.logger.warn('Africa\'s Talking credentials not configured, skipping SMS');
        return;
    }
    try {
        await axios_1.default.post('https://api.africastalking.com/version1/messaging', new URLSearchParams({
            username: atsUsername,
            to: phoneNumber,
            message,
        }).toString(), { headers: { 'Content-Type': 'application/x-www-form-urlencoded', apiKey: atsApiKey } });
    }
    catch (error) {
        functions.logger.error('SMS send failed', error);
    }
}
async function buildMenu(currentText, phoneNumber) {
    var _a, _b;
    const parts = currentText.split('*');
    const option = parts[0];
    if (currentText === '') {
        return `CON SADC RenewBridge
1. Load-Shedding Schedules
2. Solar Installers
3. Report Facility Status
4. My Alerts
0. Help`;
    }
    switch (option) {
        case '1': {
            if (parts.length === 1) {
                return 'CON Enter your area code:\nExample: Harare-Avondale';
            }
            if (parts.length === 2) {
                const areaCode = parts[1];
                try {
                    const snap = await db
                        .collection('loadsheddingSchedules')
                        .where('areaCode', '==', areaCode)
                        .orderBy('date', 'desc')
                        .limit(3)
                        .get();
                    if (snap.empty) {
                        return `END No schedules found for ${areaCode}. Try a different area code (e.g. Harare-Avondale).`;
                    }
                    const lines = snap.docs.map((doc) => {
                        var _a, _b, _c;
                        const s = doc.data();
                        const date = ((_c = (_b = (_a = s.date) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a)) === null || _c === void 0 ? void 0 : _c.toDateString()) || 'Today';
                        return `${date}: ${s.startTime}-${s.endTime} (Stage ${s.stage})`;
                    });
                    const smsBody = `SADC RenewBridge - Schedule for ${areaCode}:\n${lines.join('\n')}\n\nCheck the app for full details.`;
                    await sendSms(phoneNumber, smsBody);
                    return `END Your schedule for ${areaCode} has been sent via SMS.\n\n${lines.join('\n')}\n\nTo check another area, dial *123# again.`;
                }
                catch (error) {
                    functions.logger.error('Schedule lookup failed', error);
                    return `END Error looking up schedule for ${areaCode}. Please try again.`;
                }
            }
            break;
        }
        case '2': {
            if (parts.length === 1) {
                return `CON Select:
1. Solar Installation
2. Battery Supply
3. Maintenance
4. All Installers
0. Back`;
            }
            if (parts.length === 2) {
                const serviceTypeMap = {
                    '1': 'Solar Panel Installation',
                    '2': 'Battery Supply',
                    '3': 'Maintenance',
                    '4': '',
                };
                const serviceFilter = serviceTypeMap[parts[1]] || '';
                try {
                    let query = db.collection('solarInstallers').where('verified', '==', true);
                    const snap = await query.get();
                    let installers = snap.docs.map((doc) => doc.data());
                    if (serviceFilter) {
                        installers = installers.filter((i) => { var _a; return (_a = i.services) === null || _a === void 0 ? void 0 : _a.some((s) => s.toLowerCase().includes(serviceFilter.toLowerCase())); });
                    }
                    const smsLines = installers.slice(0, 5).map((i) => { var _a; return `${i.companyName} - ${i.phone} (${((_a = i.serviceAreas) === null || _a === void 0 ? void 0 : _a.join(', ')) || 'Multiple areas'})`; });
                    const smsBody = `SADC RenewBridge - Verified Solar Installers:\n\n${smsLines.join('\n')}\n\nVisit the app for the full directory.`;
                    await sendSms(phoneNumber, smsBody);
                    return `END ${smsLines.length} verified installers found. Details sent via SMS.`;
                }
                catch (error) {
                    functions.logger.error('Installer lookup failed', error);
                    return 'END Error looking up installers. Please try again.';
                }
            }
            break;
        }
        case '3': {
            if (parts.length === 1) {
                return 'CON Enter facility ID:';
            }
            if (parts.length === 2) {
                return `CON Select status:
1. Grid Up
2. On Generator
3. On Battery
4. Critical - Fuel Low`;
            }
            if (parts.length === 3) {
                const facilityId = parts[1];
                const statusMap = {
                    '1': 'grid_up',
                    '2': 'on_generator',
                    '3': 'on_battery',
                    '4': 'critical_fuel_low',
                };
                const newStatus = statusMap[parts[2]] || 'unknown';
                try {
                    const facilityRef = db.collection('criticalFacilities').doc(facilityId);
                    const facilityDoc = await facilityRef.get();
                    if (!facilityDoc.exists) {
                        return 'END Facility not found. Please check the ID and try again.';
                    }
                    const oldStatus = ((_a = facilityDoc.data()) === null || _a === void 0 ? void 0 : _a.backupStatus) || 'unknown';
                    await db.runTransaction(async (transaction) => {
                        transaction.update(facilityRef, {
                            backupStatus: newStatus,
                            lastReportedBy: 'ussd',
                            lastReportedTime: admin.firestore.FieldValue.serverTimestamp(),
                        });
                        transaction.set(db.collection('facilityStatusLogs').doc(), {
                            facilityId,
                            oldStatus,
                            newStatus,
                            changedBy: 'ussd',
                            timestamp: admin.firestore.FieldValue.serverTimestamp(),
                        });
                    });
                    if (newStatus === 'critical_fuel_low') {
                        const usersSnap = await db
                            .collection('users')
                            .where('role', 'in', ['field_officer', 'admin'])
                            .get();
                        const batch = db.batch();
                        usersSnap.docs.forEach((userDoc) => {
                            var _a;
                            const alertRef = db.collection('alerts').doc();
                            batch.set(alertRef, {
                                userId: userDoc.id,
                                message: `CRITICAL: ${(_a = facilityDoc.data()) === null || _a === void 0 ? void 0 : _a.name} has fuel low status (reported via USSD)`,
                                type: 'critical_facility',
                                read: false,
                                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                                data: { facilityId },
                            });
                        });
                        await batch.commit();
                    }
                    return `END Status updated to ${newStatus.replace(/_/g, ' ')} for ${(_b = facilityDoc.data()) === null || _b === void 0 ? void 0 : _b.name}. Thank you.`;
                }
                catch (error) {
                    return 'END Error updating status. Please try again.';
                }
            }
            break;
        }
        case '4': {
            return `END You have 0 new alerts.
      
Alerts will appear when:
- Load-shedding schedules change
- Critical facilities need attention
- New solar installers join

Dial *123# to return to main menu.`;
        }
        case '0': {
            return `END SADC RenewBridge
      
Energy Resilience for the SADC Region.

Menu options:
1. Check your area's load-shedding schedule
2. Find verified solar installers
3. Report backup power status for critical facilities
4. View your alerts

Powered by Zimbabwe Digital Trust Ecosystem.

Visit our website or download the app.`;
        }
        default:
            return 'END Invalid option. Please dial *123# and try again.';
    }
    return 'END Thank you for using SADC RenewBridge.';
}
exports.handleUSSD = functions.https.onRequest(async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).send('Method Not Allowed');
        return;
    }
    const { sessionId, phoneNumber, text, serviceCode } = req.body;
    functions.logger.info('USSD Request', {
        sessionId,
        phoneNumber,
        text,
        serviceCode,
    });
    const response = await buildMenu(text || '', phoneNumber || '');
    res.set('Content-Type', 'text/plain');
    res.status(200).send(response);
});
exports.simulateUssd = functions.https.onCall(async (data) => {
    const { text } = data;
    return { response: await buildMenu(text || '', '') };
});
//# sourceMappingURL=handler.js.map