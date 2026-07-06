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
exports.sendWhatsAppMessage = exports.handleWhatsApp = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const axios_1 = __importDefault(require("axios"));
const db = admin.firestore();
function buildWhatsAppResponse(text) {
    const lowerText = text.toLowerCase().trim();
    if (lowerText.includes('schedule') || lowerText.includes('load')) {
        return `🔌 *Load-Shedding Schedules*

To check your area schedule:
1. Dial *123#
2. Select option 1
3. Enter your area code (e.g., Harare-Avondale)

Or use the RenewBridge app for a full interactive view.

*Supported utilities:*
• ZESA (Zimbabwe)
• Eskom (South Africa)
• ZESCO (Zambia)
• EDM (Mozambique)
• BPC (Botswana)
• NamPower (Namibia)`;
    }
    if (lowerText.includes('installer') || lowerText.includes('solar')) {
        return `☀️ *Solar Marketplace*

Find verified solar installers, battery suppliers, and financing partners.

• Browse the full directory in the RenewBridge app
• Contact installers directly via phone
• Request quotes with one tap

Dial *123# → Option 2 for a list via SMS.`;
    }
    if (lowerText.includes('facility') || lowerText.includes('hospital') || lowerText.includes('report')) {
        return `🏥 *Critical Infrastructure Tracker*

Report backup power status:
• Dial *123# → Option 3
• Enter facility ID
• Select current status

Status options:
✅ Grid Up
⚡ On Generator
🔋 On Battery
⚠️ Critical – Fuel Low

Your report helps keep communities informed.`;
    }
    if (lowerText.includes('alert') || lowerText.includes('notification')) {
        return `🔔 *Alerts & Notifications*

You will receive alerts for:
• Load-shedding schedule changes
• Critical facility status updates
• New solar installer verifications

Enable push notifications in the RenewBridge app.`;
    }
    if (lowerText.includes('help') || lowerText.includes('menu')) {
        return `🌍 *SADC RenewBridge - Help*

I can help with:
• 📅 *Schedule* - Load-shedding info
• ☀️ *Solar* - Installer directory
• 🏥 *Facility* - Report status
• 🔔 *Alert* - Notifications
• 📞 *Contact* - Support info

*USSD:* Dial *123#
*App:* Download RenewBridge
*Web:* Visit our website

How can I help you today?`;
    }
    if (lowerText.includes('hello') || lowerText.includes('hi') || lowerText.includes('good')) {
        return `👋 Welcome to *SADC RenewBridge*!

I'm your energy resilience assistant. I can help you with:

📅 Load-shedding schedules
☀️ Solar installer directory
🏥 Critical facility status
🔔 Personalized alerts

Just type:
• "Schedule" for load-shedding info
• "Solar" for installers
• "Facility" to report status
• "Help" for all options

Or dial *123# from any phone.`;
    }
    return `🌍 *SADC RenewBridge*

Thank you for your message. Here are things you can ask me:

• "Schedule" - Load-shedding info
• "Solar" - Installer directory
• "Facility" - Report status
• "Alerts" - Notifications
• "Help" - Full menu

*Dial *123#* for USSD access (no data needed)`;
}
exports.handleWhatsApp = functions.https.onRequest(async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).send('Method Not Allowed');
        return;
    }
    const { from, text } = req.body;
    functions.logger.info('WhatsApp message received', { from, text: text === null || text === void 0 ? void 0 : text.substring(0, 100) });
    try {
        const response = buildWhatsAppResponse(text || '');
        const config = {
            headers: {
                'Content-Type': 'application/json',
                'API-Key': process.env.ATS_API_KEY || '',
            },
        };
        const atsPayload = {
            username: process.env.ATS_USERNAME || '',
            to: from,
            message: response,
        };
        await axios_1.default.post('https://api.africastalking.com/version1/messaging', new URLSearchParams(atsPayload).toString(), config);
        res.status(200).json({ status: 'sent' });
    }
    catch (error) {
        functions.logger.error('WhatsApp send failed', error);
        res.status(500).json({ error: 'Failed to send message' });
    }
});
exports.sendWhatsAppMessage = functions.https.onCall(async (data) => {
    const { to, message } = data;
    if (!to || !message) {
        throw new functions.https.HttpsError('invalid-argument', 'to and message are required');
    }
    try {
        const config = {
            headers: {
                'Content-Type': 'application/json',
                'API-Key': process.env.ATS_API_KEY || '',
            },
        };
        const payload = {
            username: process.env.ATS_USERNAME || '',
            to,
            message,
        };
        await axios_1.default.post('https://api.africastalking.com/version1/messaging', new URLSearchParams(payload).toString(), config);
        return { success: true };
    }
    catch (error) {
        functions.logger.error('WhatsApp send failed', error);
        throw new functions.https.HttpsError('internal', 'Failed to send WhatsApp message');
    }
});
//# sourceMappingURL=bot.js.map