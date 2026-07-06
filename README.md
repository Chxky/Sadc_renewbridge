# SADC RenewBridge: Technical Business Plan

**Regional Renewable Energy Resilience Platform** — *6th Pillar of the Zimbabwe Digital Trust Ecosystem*

---

## 1. Executive Summary
**SADC RenewBridge** is a multi-national digital infrastructure platform built to combat the severe energy crisis gripping the Southern African Development Community (SADC). By combining extreme offline-resilient networking (Bluetooth Mesh), centralized critical infrastructure monitoring, cross-border multi-currency payments, and clean energy incentives, RenewBridge provides a digital safety net for the region's transition to sustainable energy. 

## 2. The Market Problem: A Data-Backed Crisis
In 2024, the SADC region faced a crippling energy deficit driven by historic droughts and failing infrastructure. 

*   **Zambia (ZESCO):** The El Niño drought devastated hydro-generation capacity by 85%. With a 750MW deficit, citizens faced up to **21 hours of load shedding daily**, costing the economy an estimated **$1.3 Billion** (5% of GDP).
*   **Zimbabwe (ZESA):** Due to critical water levels at the Kariba Dam and mechanical failures at Hwange, the national grid collapsed frequently, plunging the country into **12 to 17-hour blackouts**.
*   **South Africa (Eskom):** Despite recent stabilization efforts, energy constraints still cost the South African economy a staggering **R481 Billion** in 2024.

**The Human Cost:** Hospitals lose backup power blindly, water treatment plants fail, and millions of businesses are unable to operate. Governments and NGOs lack real-time data to dispatch emergency fuel.

## 3. Revenue & Business Model
1.  **B2G & NGO Subscriptions (SaaS):** The World Bank, Red Cross, and SADC Ministries of Energy pay an enterprise subscription for API access and SAPP Compliance Dashboards to monitor regional grid health.
2.  **Marketplace Transaction Fees:** We take a small percentage fee (e.g., 2-5%) on successful cross-border solar installations booked and paid through our mobile money gateways.
3.  **Lead Generation:** Verified solar installers pay a premium subscription to be featured at the top of the regional marketplace.

---

## 4. Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   End Users                          │
│  ┌──────────┐  ┌──────────┐  ┌──────┐  ┌─────────┐ │
│  │ Flutter  │  │   USSD   │  │Whats │  │  React  │ │
│  │   App    │  │  *123#   │  │ App  │  │Dashboard│ │
│  └────┬─────┘  └────┬─────┘  └──┬───┘  └────┬────┘ │
└───────┼──────────────┼───────────┼───────────┼───────┘
        │              │           │           │
┌───────┼──────────────┼───────────┼───────────┼───────┐
│       │     Africa's Talking     │    Vite   │       │
│       │     USSD Gateway         │    React  │       │
│       └─────────┬────────────────┘           │       │
│                 │                            │       │
│         ┌───────┴────────────────────────────┘       │
│         │              │                              │
│         │   Firebase Cloud Functions (Node.js 18)    │
│         │   ┌──────────────────────────────────┐     │
│         │   │  USSD Handler  │  WhatsApp Bot   │     │
│         │   │  Alerts Engine │  Facility Mgmt  │     │
│         │   │  AI Predictor  │  Seed Data      │     │
│         │   └──────────────────────────────────┘     │
│         │              │                              │
│         │   Firebase Firestore (NoSQL)                │
│         │   ┌──────────────────────────────────┐     │
│         │   │  users │ schedules │ installers  │     │
│         │   │  facilities │ alerts │ logs     │     │
│         │   └──────────────────────────────────┘     │
│         │              │                              │
│         │   Firebase Auth (Phone OTP)                 │
│         └─────────────────────────────────────────────┘
│           Security Rings: TLS 1.3 → AES-256 → RBAC    │
│           → Mutual TLS (IoT) → AI Anomaly → Compliance │
└───────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Component | Technology |
|-----------|------------|
| Mobile App | Flutter (Dart), sqflite offline cache |
| Admin Dashboard | React 18, TypeScript, Ant Design, Recharts, Leaflet |
| Backend/API | Firebase (Firestore, Cloud Functions, Auth) |
| USSD Gateway | Africa's Talking (Node.js webhook) |
| WhatsApp Bot | Africa's Talking API / Twilio |
| Mobile Money | Paynow, EcoCash API (ready for integration) |
| AI Anomaly | Linear regression + TensorFlow Lite stubs |
| Hosting | Firebase Hosting (dashboard), Firebase Functions |
| Auth | Firebase Auth (phone OTP) |

---

## Project Structure

```
sadc-renewbridge/
├── sadc_renewbridge/          # Flutter mobile application
│   ├── lib/
│   │   ├── main.dart
│   │   ├── config/            # Theme, constants
│   │   ├── models/            # Data models for Firestore
│   │   ├── services/          # Firestore, Auth, Offline cache
│   │   ├── providers/         # State management (Provider)
│   │   ├── screens/           # UI screens
│   │   │   ├── auth/          # Login, OTP verification
│   │   │   ├── home/          # Main navigation
│   │   │   ├── loadshedding/  # Schedule views
│   │   │   ├── marketplace/   # Solar installer directory
│   │   │   ├── facilities/    # Infrastructure map & reporting
│   │   │   ├── alerts/        # Notifications
│   │   │   ├── profile/       # User settings
│   │   │   └── field_officer/ # Field officer dashboard
│   │   ├── widgets/           # Reusable components
│   │   └── ussd/              # USSD interaction handler
│   └── pubspec.yaml
│
├── admin-dashboard/           # React admin dashboard
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard/     # Home with stats & charts
│   │   │   ├── ScheduleManager/ # CRUD load-shedding
│   │   │   ├── InstallerManager/ # CRUD solar installers
│   │   │   ├── FacilityTracker/  # Map + facility management
│   │   │   ├── AlertManager/     # Alert monitoring
│   │   │   └── Reports/         # Analytics & export
│   │   ├── contexts/          # Auth context
│   │   ├── services/          # Firestore service
│   │   ├── types/             # TypeScript definitions
│   │   └── config/            # Firebase config
│   └── package.json
│
├── backend/                   # Firebase backend
│   ├── functions/src/
│   │   ├── index.ts           # Entry point, shared endpoints
│   │   ├── ussd/handler.ts    # Africa's Talking USSD webhook
│   │   ├── whatsapp/bot.ts    # WhatsApp bot handler
│   │   ├── alerts/            # Load-shedding alert engine
│   │   ├── facilities/        # Status reporting & history
│   │   ├── marketplace/       # Quote request system
│   │   ├── ai/                # Load prediction & anomaly detection
│   │   └── admin/             # Demo data seeder
│   ├── firestore.rules        # Security rules (6-ring model)
│   ├── firestore.indexes.json # Composite indexes
│   └── firebase.json          # Firebase configuration
│
└── README.md
```

---

## Setup Instructions

### Prerequisites

- Node.js 18+
- Flutter SDK 3.0+
- Firebase CLI (`npm install -g firebase-tools`)
- A Firebase project with Blaze plan (for Cloud Functions)
- Africa's Talking API credentials (for USSD/WhatsApp)

### 1. Firebase Setup

```bash
# Login to Firebase
firebase login

# Initialize project (use existing project)
cd backend
firebase init

# Set environment variables for Functions
firebase functions:config:set ats.api_key="YOUR_ATS_API_KEY"
firebase functions:config:set ats.username="YOUR_ATS_USERNAME"
```

### 2. Deploy Backend

```bash
cd backend
npm install --prefix functions
firebase deploy --only functions,firestore,rules,indexes
```

### 3. Flutter App

```bash
cd sadc_renewbridge
flutter pub get

# Configure Firebase for Flutter
# See: https://firebase.google.com/docs/flutter/setup
# Place google-services.json (Android) and GoogleService-Info.plist (iOS)

flutter run
```

### 4. Admin Dashboard

```bash
cd admin-dashboard
npm install

# Create .env file (see .env.example)
cp .env.example .env
# Edit .env with your Firebase project details

npm run dev     # Development at http://localhost:3000
npm run build   # Production build
```

### 5. Seed Demo Data

```bash
# Call the Cloud Function from the dashboard after login
# Or via Firebase CLI:
firebase functions:call seedDemoData
```

---

## Environment Variables

### Admin Dashboard (`admin-dashboard/.env`)

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### Cloud Functions Configuration

```bash
firebase functions:config:set ats.api_key="YOUR_AFRICASTALKING_API_KEY"
firebase functions:config:set ats.username="YOUR_AFRICASTALKING_USERNAME"
firebase functions:config:set twilio.account_sid="YOUR_TWILIO_SID"
firebase functions:config:set twilio.auth_token="YOUR_TWILIO_TOKEN"
firebase functions:config:set twilio.whatsapp_number="+1415XXXXXXX"
```

---

## USSD Flow

```
User dials *123#
├── 1. Load-Shedding
│   └── Enter area code → SMS with schedule
├── 2. Solar Installers
│   └── Select service type → SMS with providers
├── 3. Report Facility Status
│   ├── Enter facility ID
│   └── Select status → Confirmation
├── 4. My Alerts
│   └── Shows recent alerts count
└── 0. Help
    └── Full menu guide
```

---

## Firestore Schema

### Users (`users`)
| Field | Type | Description |
|-------|------|-------------|
| uid | string | Firebase Auth UID |
| phoneNumber | string | E.164 format |
| fullName | string | User's full name |
| areaCode | string | e.g. "Harare-Avondale" |
| preferredLanguage | string | en/sn/nd/pt/af |
| role | string | citizen / field_officer / admin |

### Load-Shedding Schedules (`loadsheddingSchedules`)
| Field | Type | Description |
|-------|------|-------------|
| utility | string | Utility provider name |
| areaCode | string | Geographic area |
| date | Timestamp | Schedule date |
| startTime | string | HH:mm format |
| endTime | string | HH:mm format |
| stage | number | Load-shedding stage (1-8) |
| source | string | manual / scraped |

### Critical Facilities (`criticalFacilities`)
| Field | Type | Description |
|-------|------|-------------|
| name | string | Facility name |
| type | string | hospital/clinic/school/waterpump |
| location | GeoPoint | Lat/lng coordinates |
| backupStatus | string | grid_up / on_generator / on_battery / unknown / critical_fuel_low |
| fuelLevel | number | Percentage (0-100) |
| batteryLevel | number | Percentage (0-100) |

### Solar Installers (`solarInstallers`)
| Field | Type | Description |
|-------|------|-------------|
| companyName | string | Business name |
| services | array<string> | Service types |
| phone | string | Contact number |
| rating | number | 0-5 star rating |
| verified | boolean | Admin verification |
| serviceAreas | array<string> | Geographic coverage |

---

## Security Architecture (Six-Ring Model)

- **Ring 1:** TLS 1.3 for all network communications
- **Ring 2:** AES-256 encryption at rest; field-level encryption stubs for PII
- **Ring 3:** Firebase Auth (phone OTP) with RBAC via Firestore security rules
- **Ring 4:** X.509 mutual TLS stubs (for future IoT inverter/battery integration)
- **Ring 5:** AI anomaly detection monitoring facility changes and USSD traffic
- **Ring 6:** Compliance hooks — data export, consent flags, breach templates

---

## Offline & Low-Resource Design

- Flutter app caches 7 days of schedules + nearest 20 facilities via sqflite
- USSD works on 2G with zero data plan
- WhatsApp Bot with SMS fallback
- Automatic background sync when connectivity returns

---

## Development Roadmap (8-Week MVP)

| Weeks | Focus |
|-------|-------|
| 1-2 | Firebase setup, Flutter auth, bottom nav, schedule view, dashboard skeleton |
| 3-4 | USSD handler, schedule admin, push to app, solar marketplace |
| 5-6 | Infrastructure tracker map, field officer reporting, real-time status |
| 7-8 | AI forecast, demo data, security rules, offline testing, pilot prep |

---

## Ecosystem Integration: GreenCred MVP

GreenCred is the national clean energy incentive platform for Zimbabwe, tightly integrated with SADC RenewBridge. 

### GreenCred Workspace Structure
- `/greencred-firebase`: Firebase Cloud Functions and Firestore Rules.
- `/greencred_mobile`: Flutter citizen and ambassador mobile application.
- `/greencred-dashboard`: React and Vite based dashboard for administration.
- `/mqtt-broker`: Mosquitto broker configuration.
- `/docs`: Documentation and guides.

### GreenCred Setup Instructions

**Backend (Firebase)**
1. `cd greencred-firebase`
2. `npm install`
3. Start emulators: `firebase emulators:start`

**Mobile App (Flutter)**
1. `cd greencred_mobile`
2. `flutter pub get`
3. `flutter run`

**Dashboard (React)**
1. `cd greencred-dashboard`
2. `npm install`
3. `npm run dev`

**Demo Data Seeding**
1. Run `node scripts/seed-data.js` while the Firebase emulator is running to populate the 100 households and mock credits.

---

## License

Proprietary — Copyright (c) 2026 Pardon Mahara & NextlyTech. All rights reserved. 
See the [LICENSE](LICENSE) file for full terms and conditions. Contact: nextly@zohomail.com
