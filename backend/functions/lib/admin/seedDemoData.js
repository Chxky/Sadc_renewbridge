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
exports.seedDemoData = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
exports.seedDemoData = functions.https.onCall(async (data, context) => {
    var _a;
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
    }
    const userDoc = await db.collection('users').doc(context.auth.uid).get();
    if (!userDoc.exists || ((_a = userDoc.data()) === null || _a === void 0 ? void 0 : _a.role) !== 'admin') {
        throw new functions.https.HttpsError('permission-denied', 'Only admins can seed demo data');
    }
    const demoData = generateDemoData();
    const results = {};
    const schedulesBatch = db.batch();
    demoData.schedules.forEach((schedule) => {
        const ref = db.collection('loadsheddingSchedules').doc();
        schedulesBatch.set(ref, schedule);
    });
    await schedulesBatch.commit();
    results.schedules = demoData.schedules.length;
    const installersBatch = db.batch();
    demoData.installers.forEach((installer) => {
        const ref = db.collection('solarInstallers').doc();
        installersBatch.set(ref, installer);
    });
    await installersBatch.commit();
    results.installers = demoData.installers.length;
    const facilitiesBatch = db.batch();
    demoData.facilities.forEach((facility) => {
        const ref = db.collection('criticalFacilities').doc();
        facilitiesBatch.set(ref, facility);
    });
    await facilitiesBatch.commit();
    results.facilities = demoData.facilities.length;
    functions.logger.info('Demo data seeded', results);
    return {
        success: true,
        message: `Seeded ${results.schedules} schedules, ${results.installers} installers, ${results.facilities} facilities`,
        results,
    };
});
function generateDemoData() {
    const today = new Date();
    const schedules = [];
    const areas = [
        'Harare-Avondale', 'Harare-CBD', 'Harare-Borrowdale',
        'Bulawayo-CBD', 'Bulawayo-Hillside',
        'Mutare', 'Gweru', 'Masvingo',
        'Johannesburg-CBD', 'Cape-Town-CBD', 'Durban-CBD',
        'Lusaka', 'Maputo',
    ];
    const utilities = [
        'ZESA (Zimbabwe)', 'ZESA (Zimbabwe)', 'ZESA (Zimbabwe)',
        'Eskom (South Africa)', 'Eskom (South Africa)', 'Eskom (South Africa)',
        'ZESCO (Zambia)', 'EDM (Mozambique)',
    ];
    for (let day = 0; day < 14; day++) {
        const date = new Date(today);
        date.setDate(date.getDate() + day);
        const numSchedules = Math.floor(Math.random() * 4) + 1;
        for (let i = 0; i < numSchedules; i++) {
            const area = areas[Math.floor(Math.random() * areas.length)];
            const utility = utilities[Math.floor(Math.random() * utilities.length)];
            const startHour = 6 + Math.floor(Math.random() * 14);
            const duration = 2 + Math.floor(Math.random() * 4);
            const endHour = startHour + duration;
            schedules.push({
                utility,
                areaCode: area,
                date: admin.firestore.Timestamp.fromDate(date),
                startTime: `${startHour.toString().padStart(2, '0')}:00`,
                endTime: `${endHour.toString().padStart(2, '0')}:00`,
                stage: Math.floor(Math.random() * 4) + 1,
                source: 'manual',
                lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
            });
        }
    }
    const installers = [
        {
            companyName: 'SolarTech Zimbabwe',
            services: ['Solar Panel Installation', 'Battery Supply & Installation', 'Inverter Supply & Installation'],
            phone: '+263 77 123 4567',
            email: 'info@solartech.co.zw',
            website: 'https://solartech.co.zw',
            rating: 4.5,
            verified: true,
            serviceAreas: ['Harare', 'Bulawayo', 'Mutare'],
            description: 'Leading solar solutions provider in Zimbabwe with 10+ years experience.',
            quoteRequests: 0,
        },
        {
            companyName: 'GreenEnergy Solutions',
            services: ['Solar Panel Installation', 'Solar Water Heating', 'System Design & Consulting'],
            phone: '+263 78 987 6543',
            email: 'info@greenenergy.co.zw',
            rating: 4.2,
            verified: true,
            serviceAreas: ['Harare', 'Chitungwiza'],
            description: 'Specializing in residential and commercial solar installations.',
            quoteRequests: 0,
        },
        {
            companyName: 'PowerWise SA',
            services: ['Battery Supply & Installation', 'Hybrid System Integration', 'Maintenance & Repairs'],
            phone: '+27 82 345 6789',
            email: 'info@powerwise.co.za',
            rating: 4.7,
            verified: true,
            serviceAreas: ['Johannesburg', 'Pretoria', 'Cape Town'],
            description: 'Premium battery and hybrid system specialist serving South Africa.',
            quoteRequests: 0,
        },
        {
            companyName: 'EcoSun Mozambique',
            services: ['Solar Panel Installation', 'Financing & Leasing', 'System Design & Consulting'],
            phone: '+258 84 123 4567',
            email: 'info@ecosun.co.mz',
            rating: 4.0,
            verified: false,
            serviceAreas: ['Maputo', 'Beira', 'Nampula'],
            description: 'Making solar accessible through flexible financing options.',
            quoteRequests: 0,
        },
        {
            companyName: 'SolarConnect Zambia',
            services: ['Solar Panel Installation', 'Inverter Supply & Installation', 'Maintenance & Repairs'],
            phone: '+260 97 765 4321',
            rating: 4.3,
            verified: true,
            serviceAreas: ['Lusaka', 'Kitwe', 'Ndola'],
            description: 'Trusted solar partner for Zambian homes and businesses.',
            quoteRequests: 0,
        },
    ];
    const facilities = [
        {
            name: 'Parirenyatwa Hospital',
            type: 'hospital',
            location: new admin.firestore.GeoPoint(-17.8252, 31.0403),
            backupStatus: 'on_generator',
            lastReportedBy: 'system',
            lastReportedTime: admin.firestore.FieldValue.serverTimestamp(),
            fuelLevel: 65,
            batteryLevel: 80,
            address: 'Harare, Zimbabwe',
            contactPhone: '+263 4 790 511',
        },
        {
            name: 'Harare Central Hospital',
            type: 'hospital',
            location: new admin.firestore.GeoPoint(-17.8361, 31.0464),
            backupStatus: 'grid_up',
            lastReportedBy: 'system',
            lastReportedTime: admin.firestore.FieldValue.serverTimestamp(),
            fuelLevel: 100,
            batteryLevel: 95,
            address: 'Harare, Zimbabwe',
        },
        {
            name: 'Avondale Clinic',
            type: 'clinic',
            location: new admin.firestore.GeoPoint(-17.7910, 31.0540),
            backupStatus: 'critical_fuel_low',
            lastReportedBy: 'system',
            lastReportedTime: admin.firestore.FieldValue.serverTimestamp(),
            fuelLevel: 12,
            batteryLevel: 45,
            address: 'Avondale, Harare',
        },
        {
            name: 'Bulawayo United Hospital',
            type: 'hospital',
            location: new admin.firestore.GeoPoint(-20.1500, 28.5800),
            backupStatus: 'on_battery',
            lastReportedBy: 'system',
            lastReportedTime: admin.firestore.FieldValue.serverTimestamp(),
            fuelLevel: 90,
            batteryLevel: 55,
            address: 'Bulawayo, Zimbabwe',
        },
        {
            name: 'Chitungwiza Central Hospital',
            type: 'hospital',
            location: new admin.firestore.GeoPoint(-18.0000, 31.0600),
            backupStatus: 'unknown',
            lastReportedBy: 'system',
            lastReportedTime: admin.firestore.FieldValue.serverTimestamp(),
            address: 'Chitungwiza, Zimbabwe',
        },
        {
            name: 'Mutare Provincial Hospital',
            type: 'hospital',
            location: new admin.firestore.GeoPoint(-18.9700, 32.6700),
            backupStatus: 'on_generator',
            fuelLevel: 40,
            batteryLevel: 60,
            address: 'Mutare, Zimbabwe',
        },
        {
            name: 'Rusape Clinic',
            type: 'clinic',
            location: new admin.firestore.GeoPoint(-18.5300, 32.1200),
            backupStatus: 'grid_up',
            address: 'Rusape, Zimbabwe',
        },
        {
            name: 'Glen Norah High School',
            type: 'school',
            location: new admin.firestore.GeoPoint(-17.8800, 30.9700),
            backupStatus: 'unknown',
            address: 'Glen Norah, Harare',
        },
        {
            name: 'Mbudzi Water Pump Station',
            type: 'waterpump',
            location: new admin.firestore.GeoPoint(-17.8700, 31.0200),
            backupStatus: 'on_generator',
            fuelLevel: 55,
            batteryLevel: 30,
            address: 'Harare, Zimbabwe',
        },
        {
            name: 'Mater Dei Hospital',
            type: 'hospital',
            location: new admin.firestore.GeoPoint(-20.1700, 28.6200),
            backupStatus: 'grid_up',
            address: 'Bulawayo, Zimbabwe',
        },
        {
            name: 'Gwanda District Hospital',
            type: 'hospital',
            location: new admin.firestore.GeoPoint(-20.9400, 29.0000),
            backupStatus: 'critical_fuel_low',
            fuelLevel: 8,
            batteryLevel: 20,
            address: 'Gwanda, Zimbabwe',
        },
        {
            name: 'Johannesburg General Hospital',
            type: 'hospital',
            location: new admin.firestore.GeoPoint(-26.2000, 28.0400),
            backupStatus: 'grid_up',
            address: 'Johannesburg, South Africa',
        },
        {
            name: 'Maputo Central Hospital',
            type: 'hospital',
            location: new admin.firestore.GeoPoint(-25.9700, 32.5700),
            backupStatus: 'on_generator',
            fuelLevel: 70,
            batteryLevel: 85,
            address: 'Maputo, Mozambique',
        },
        {
            name: 'Lusaka University Teaching Hospital',
            type: 'hospital',
            location: new admin.firestore.GeoPoint(-15.4100, 28.3100),
            backupStatus: 'on_battery',
            batteryLevel: 70,
            address: 'Lusaka, Zambia',
        },
        {
            name: 'Warren Park Water Pump',
            type: 'waterpump',
            location: new admin.firestore.GeoPoint(-17.8500, 30.9100),
            backupStatus: 'critical_fuel_low',
            fuelLevel: 5,
            batteryLevel: 15,
            address: 'Warren Park, Harare',
        },
    ];
    return { schedules, installers, facilities };
}
//# sourceMappingURL=seedDemoData.js.map