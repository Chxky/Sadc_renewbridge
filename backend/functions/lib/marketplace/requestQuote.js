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
exports.getInstallerQuotes = exports.requestSolarQuote = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
exports.requestSolarQuote = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
    }
    const { installerId, userName, userPhone, area, message } = data;
    if (!installerId) {
        throw new functions.https.HttpsError('invalid-argument', 'installerId is required');
    }
    const installerDoc = await db.collection('solarInstallers').doc(installerId).get();
    if (!installerDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'Installer not found');
    }
    const installer = installerDoc.data();
    await db.collection('solarInstallers').doc(installerId).update({
        quoteRequests: admin.firestore.FieldValue.increment(1),
    });
    const quoteRef = await db.collection('solarQuotes').add({
        installerId,
        userId: context.auth.uid,
        userName: userName || '',
        userPhone: userPhone || context.auth.token.phone_number || '',
        area: area || '',
        message: message || '',
        status: 'pending',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    const alertRef = db.collection('alerts').doc();
    await alertRef.set({
        userId: installerId,
        message: `New quote request from ${userName || 'a user'} in ${area || 'your area'}`,
        type: 'marketplace_quote',
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        data: {
            quoteId: quoteRef.id,
            userName,
            userPhone,
            area,
        },
    });
    return {
        success: true,
        quoteId: quoteRef.id,
        installerName: installer.companyName,
        installerPhone: installer.phone,
    };
});
exports.getInstallerQuotes = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
    }
    const { installerId } = data;
    let query = db.collection('solarQuotes').orderBy('createdAt', 'desc');
    if (installerId) {
        query = query.where('installerId', '==', installerId);
    }
    else {
        query = query.where('userId', '==', context.auth.uid);
    }
    const snap = await query.limit(50).get();
    return snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
});
//# sourceMappingURL=requestQuote.js.map