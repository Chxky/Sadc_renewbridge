# SADC RenewBridge — Technical Brief

## Architecture, Security & Implementation Details

**For:** Technical Evaluators, CTOs, Infrastructure Auditors  
**Version:** 1.0 | July 2026

---

## 1. System Architecture

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌────────────────┐  │
│  │ Flutter App       │  │ React Dashboard  │  │ USSD           │  │
│  │ (Android/iOS/Web) │  │ (TypeScript/AntD)│  │ (*123#)        │  │
│  └────────┬─────────┘  └────────┬────────┘  └───────┬────────┘  │
│           │                      │                    │           │
│  ┌────────┴──────────────────────┴────────────────────┴────────┐ │
│  │                 GATEWAY LAYER                                 │ │
│  │  Firebase Auth │ Cloud Functions │ API Gateway │ Vercel CDN  │ │
│  └────────────────────────┬─────────────────────────────────────┘ │
│                           │                                       │
│  ┌────────────────────────┴─────────────────────────────────────┐ │
│  │                   SERVICE LAYER                                │ │
│  │  ┌─────────────┐ ┌──────────────┐ ┌──────────────────────┐   │ │
│  │  │ Schedules    │ │ Installer     │ │ Facility Tracker     │   │ │
│  │  │ Service      │ │ Marketplace   │ │ Service              │   │ │
│  │  └─────────────┘ └──────────────┘ └──────────────────────┘   │ │
│  └────────────────────────┬─────────────────────────────────────┘ │
│                           │                                       │
│  ┌────────────────────────┴─────────────────────────────────────┐ │
│  │                   DATA LAYER                                   │ │
│  │  Firebase Firestore │ Firebase Storage │ AI/ML (TensorFlow)   │ │
│  └─────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

### 1.2 Technology Stack — Complete

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Mobile App | Flutter/Dart | 3.x | Cross-platform client |
| Admin Dashboard | React 18 + TypeScript | 18.x | Government command console |
| UI Framework | Ant Design | 5.x | Enterprise UI components |
| State Management (Dashboard) | Zustand | 4.x | Lightweight state |
| State Management (Flutter) | Provider | 6.x | Inherited widget pattern |
| Backend | Firebase Cloud Functions | Node.js 18 | Serverless API |
| Database | Firestore (NoSQL) | Native | Real-time + offline |
| Auth | Firebase Auth | Native | Phone OTP |
| Hosting (Dashboard) | Vercel | Edge | Global CDN |
| Hosting (App) | Firebase Hosting | Global | Asset delivery |
| USSD Gateway | Africa's Talking | REST/SDK | *123# integration |
| WhatsApp | Twilio/Africa's Talking | REST/SDK | Chatbot |
| SMS | Africa's Talking API | REST | Fallback |
| AI/ML | TensorFlow.js | 2.x | Load-shedding prediction |
| Maps | Google Maps JS API | 3.x | Facility mapping |

---

## 2. Data Model

### 2.1 Firestore Collections

```
users/
  {uid}:
    name: string
    phone: string
    role: "citizen" | "officer" | "admin"
    areas: [string]         // subscribed area codes
    createdAt: Timestamp

schedules/
  {scheduleId}:
    areaCode: string
    utility: string          // "ZESA" | "Eskom" | "ZESCO"
    date: Timestamp
    slots: [
      { start: Timestamp, end: Timestamp, stage: int, description: string }
    ]
    source: string           // "scraped" | "manual" | "api"
    createdAt: Timestamp

installers/
  {installerId}:
    businessName: string
    contactPhone: string
    email: string
    services: [string]       // "solar" | "battery" | "inverter" | "maintenance"
    areas: [string]          // service coverage areas
    isVerified: boolean
    rating: number
    reviewCount: number
    priceRange: string       // "$" | "$$" | "$$$"
    createdAt: Timestamp

facilities/
  {facilityId}:
    name: string
    type: "hospital" | "clinic" | "school" | "waterpump" | "other"
    coordinates: GeoPoint
    district: string
    province: string
    backupPower: "generator" | "solar" | "battery" | "none" | "hybrid"
    fuelStatus: "full" | "medium" | "low" | "empty"
    lastReported: Timestamp
    contactPhone: string
    status: "active" | "inactive"
    createdAt: Timestamp

facilityStatusLogs/
  {logId}:                  // append-only audit trail
    facilityId: string
    previousFuelStatus: string | null
    newFuelStatus: string
    powerStatus: "on" | "off"
    generatorStatus: "running" | "off" | "fault"
    reportedBy: string       // userId
    notes: string
    timestamp: Timestamp

alerts/
  {alertId}:
    facilityId: string
    type: "fuel_low" | "power_outage" | "generator_fault" | "general"
    severity: "info" | "warning" | "critical"
    message: string
    acknowledged: boolean
    acknowledgedBy: string | null
    acknowledgedAt: Timestamp | null
    createdAt: Timestamp

areaCodes/
  {areaCode}:
    name: string
    province: string
    utility: string
    coordinates: GeoPoint (approx center)
    activeStages: [int]
    createdAt: Timestamp
```

### 2.2 Security Rules (Simplified)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Citizens can read schedules and browse installers
    match /schedules/{doc} {
      allow read: if request.auth != null;
    }
    match /installers/{doc} {
      allow read: if request.auth != null;
      allow write: if request.auth.token.role == 'admin';
    }
    
    // Facility read is public (map view), write is restricted
    match /facilities/{doc} {
      allow read: if true;
      allow write: if request.auth.token.role in ['officer', 'admin'];
    }

    // Audit log — append-only via Cloud Function
    match /facilityStatusLogs/{doc} {
      allow read: if request.auth.token.role in ['officer', 'admin'];
      allow create: if request.auth.token.role in ['officer', 'admin'];
      allow update, delete: if false;  // immutable
    }

    // User data — self only
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid 
                         || request.auth.token.role == 'admin';
    }
  }
}
```

---

## 3. API Endpoints

### 3.1 Cloud Functions (HTTP)

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/ussdHandler` | POST | Public (USSD GW) | USSD session routing |
| `/whatsappWebhook` | POST | Public (Twilio) | WhatsApp message handler |
| `/sendAlert` | POST | Admin only | Trigger SMS/WhatsApp alert |
| `/scrapeSchedules` | POST | Admin only | Trigger schedule sync |
| `/predictLoadshedding` | GET | Authenticated | AI prediction for area |
| `/generateReport` | GET | Admin only | Export facility report (PDF/CSV) |
| `/health` | GET | Public | Health check |

### 3.2 Client-Side SDK Usage

```typescript
// Firestore direct reads (React/Firebase SDK)
const schedules = await getDocs(
  query(
    collection(db, 'schedules'),
    where('areaCode', '==', userArea),
    where('date', '>=', today)
  )
);

// Cloud Function call (predict)
const predictFn = httpsCallable(functions, 'predictLoadshedding');
const result = await predictFn({ areaCode: 'HRE01' });
// result.data = { probability: 0.85, confidence: 'high', nextOutage: '2026-07-07T14:00:00Z' }
```

---

## 4. Offline-First Strategy

### 4.1 Flutter App

| Data | Storage Mechanism | Retention | Sync Strategy |
|------|------------------|-----------|---------------|
| Schedules | sqflite (SQLite) | 7 days | Full refresh every 6hrs online |
| Facilities (nearest 20) | sqflite | 7 days | Full refresh on map open |
| Installers | sqflite | 3 days | Full refresh on browse |
| Facility Status (cache) | sqflite | 24hrs | Update on report submission |
| Auth Token | flutter_secure_storage | Until expiry | Auto-refresh on reconnect |

### 4.2 Web Dashboard

| Feature | Strategy |
|---------|----------|
| Firestore Setup | onSnapshot for real-time; getDocs for initial load |
| Auth | Firebase Auth with indexedDB persistence |
| State | Zustand with localStorage cache for non-sensitive data |
| Maps | Tile caching via service worker (Workbox) |

### 4.3 USSD (Always Online by Design)

USSD requires network — but works on **any phone** with any network (Econet, NetOne, Telecel). No data plan needed. This is the "emergency channel" that always works.

---

## 5. Security Implementation

### 5.1 Firebase Security

- **Authentication:** Phone OTP mandatory for all users
- **Custom Claims:** `role` claim set server-side (citizen → officer → admin)
- **Firestore Rules:** Least privilege per collection (read above)
- **Functions:** AppCheck for all HTTP endpoints
- **Rate Limiting:** Cloud Armor / Firebase Extensions for USSD abuse protection

### 5.2 Data Protection

| Data Type | Protection |
|-----------|------------|
| Phone numbers | Stored in Firestore (encrypted at rest); never in logs |
| Facility locations | Read-public; write-restricted to officers+ |
| Schedule data | Public-read; admin-write |
| Audit logs | Append-only; timestamp+userId signed |

### 5.3 Penetration Testing Scope (Pre-Production)

- OWASP Top 10 (Firebase-specific risks)
- USSD injection testing
- Phone number enumeration prevention
- WhatsApp bot prompt injection testing

---

## 6. USSD Technical Implementation

### 6.1 Shortcode Request

- **Target:** *123# (National Shortcode) or *456# (test/regional)
- **Provider:** Africa's Talking (Potraz-approved gateway)
- **Cost:** ~$0.02/session
- **Timeline:** 2-4 weeks for PoTRaZ approval

### 6.2 USSD Flow

```
Dial *123#

Welcome to SADC RenewBridge
1. Load-Shedding Schedule
2. Find Solar Installer
3. Report Facility Status
4. Emergency Alert
0. Help

[User selects 1]

Enter Area Code (e.g., HRE01):
[User enters area code]

Schedule for Area HRE01 (Harare Central):
Mon Jul 7: 06-10 (Stage 2), 14-18 (Stage 2)
Tue Jul 8: 08-12 (Stage 2), 20-00 (Stage 3)
Send "Y" to subscribe to alerts
Send "0" for main menu
```

### 6.3 USSD Session Management

- Session timeout: 120 seconds
- Menu depth: max 4 levels per session
- Cost: User pays standard network charge (~$0.01); platform covers premium portion (~$0.01)
- Language: English (local languages in Phase 2)

---

## 7. AI/ML Implementation

### 7.1 Load-Shedding Prediction

**Model:** Linear Regression with feature engineering

**Features:**
- Day of week (categorical, one-hot encoded)
- Hour of day (sin/cos encoding)
- National grid frequency (feature engineered from ZESA data)
- Weather (temperature anomaly)
- Recent outage duration (rolling 7-day avg)
- Season (summer/winter — higher demand in winter)
- Month (water levels, hydro availability)

**Output:** Probability of outage for each 2-hour block, 72-hour horizon

### 7.2 Data Pipeline

```
Raw Data → Feature Engineering → Model Inference → Store Prediction → Serve via API
[ZESA scraped data, weather API, calendar]
```

### 7.3 Thresholds

| Prediction Probability | Label | Action |
|----------------------|-------|--------|
| < 0.3 | Low | No notification |
| 0.3 - 0.6 | Medium | Quiet update |
| 0.6 - 0.8 | High | Push notification |
| 0.8+ | Very High | Alert + WhatsApp broadcast |

---

## 8. Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| USSD response time | < 1 second | Africa's Talking dashboard |
| Firestore read (schedule) | < 200ms | Firebase console |
| Cloud Function cold start | < 2 seconds | Cloud Functions monitoring |
| App startup (cold) | < 3 seconds | Firebase Performance |
| App startup (warm) | < 1 second | Firebase Performance |
| Offline schedule load | < 500ms | SQFlite timing |
| Push notification delivery | < 5 seconds | FCM analytics |
| Dashboard page load | < 2 seconds | Lighthouse |

---

## 9. Deployment Pipeline

### 9.1 CI/CD (GitHub Actions)

```
┌─────────┐    ┌──────────┐    ┌─────────┐    ┌───────────────┐
│ PR       │───>│  Lint    │───>│  Test   │───>│  Build        │
│ (feature)│    │ eslint/  │    │ jest/   │    │  tsc / flutter│
│          │    │ dartfmt  │    │ flutter │    │  analyze      │
└─────────┘    └──────────┘    └─────────┘    └───────┬───────┘
                                                       │
                                              ┌────────┴────────┐
                                              │ Deploy Preview  │
                                              │ (Vercel/Firebase│
                                              │  Hosting)       │
                                              └─────────────────┘
```

### 9.2 Environments

| Environment | Firestore | Auth | Hosting |
|-------------|-----------|------|---------|
| Development | dev-project | test users | dev.vercel.app |
| Staging | staging-project | test users | staging.vercel.app |
| Production | prod-project | real users | renewbridge.org |

---

## 10. Monitoring & Observability

### 10.1 Tools

| Layer | Tool | Metrics |
|-------|------|---------|
| Frontend (Dashboard) | Sentry | JS errors, page load, API latency |
| Flutter App | Sentry + Firebase Crashlytics | ANR, crash rate, slow frames |
| Backend (Functions) | Firebase + Sentry | Function duration, error rate, cold start |
| Database | Firestore Console | Read/write ops, latency, index performance |
| USSD | Africa's Talking Dashboard | Session count, drop-off, cost |
| Uptime | Better Uptime / Uptime Robot | 99.5% SLA monitoring |
| Analytics | Firebase Analytics | User retention, feature usage, DAU/MAU |

### 10.2 Alerting

- **Critical (Pager duty):** Firestore outage, Auth failure, USSD gateway down
- **Warning (Email):** Error rate > 1%, Function latency > 3s
- **Info (Slack):** Weekly metrics, user milestones

---

## 11. Scaling Strategy

| Load Level | Users | Firestore Scale | Strategy |
|-----------|-------|----------------|----------|
| Pilot | 1,000 | Blaze plan | Standard index |
| Growth | 10,000 | Blaze + caching | Firebase CDN for static; Firestore composite indexes |
| Scale | 100,000 | Blaze + sharding | Firestore sharding by areaCode; cloud function batching |
| Regional | 1,000,000+ | Enterprise | Multi-region Firestore; read replicas; dedicated USSD gateway |

---

## 12. Development Status

| Component | Status | Lines of Code |
|-----------|--------|---------------|
| Admin Dashboard (React/TS) | ✅ Complete | ~15,000 |
| Flutter Mobile App | ✅ Complete | ~10,000 |
| USSD Gateway Integration | ⏳ Stub ready | N/A |
| WhatsApp Bot | ⏳ Stub ready | N/A |
| AI Prediction Engine | ⏳ Design complete | N/A |
| CI/CD Pipeline | ✅ Complete | N/A |
| Docker Images | ✅ Complete | 3 Dockerfiles |
| Firebase Setup Scripts | ✅ Complete | 4 scripts |
| Sentry Integration | ✅ Complete | JS + Flutter |
| Dark Mode | ✅ Complete | App + Dashboard |
| Unit Tests | ✅ Complete | Jest + flutter_test |
| Mock Data | ✅ Complete | Enriched datasets |

---

*"Built for the grid that exists, designed for the grid that should be."*
