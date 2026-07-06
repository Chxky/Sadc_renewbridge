# SADC RenewBridge — Pilot Brief

## One-Page Summary (Golden Document Style)

---

### The Problem

Southern Africa faces an unprecedented energy crisis. Zimbabwe experiences up to 18 hours of daily load-shedding; South Africa's Stage 6 outages cost the economy an estimated ZAR 500 million per day. Across the SADC region, hospitals, clinics, schools, and water facilities lack real-time visibility into backup power status. Citizens have no centralised source of truth for scheduled outages or verified solar installers.

### The Solution

**SADC RenewBridge** is a mobile-first, offline-capable energy resilience platform that serves as the 6th pillar of the Zimbabwe Digital Trust Ecosystem. It delivers three core modules that require no energy trading licence:

| Module | What It Does | Impact |
|--------|--------------|--------|
| **Load-Shedding Hub** | Aggregates schedules from ZESA, Eskom, ZESCO, EDM, BPC, NamPower, LEC, SEC. Delivers personalised alerts via USSD, WhatsApp, and push notifications. | Citizens know exactly when outages will hit their area — no more guessing. |
| **Solar Marketplace** | Verified directory of installers, battery suppliers, and financing partners. Lead generation (no payments). | Trusted access to solar solutions, reducing reliance on grid. |
| **Critical Infrastructure Tracker** | Live map of hospitals, clinics, schools, and water pumps with backup power status. Field officers submit updates via mobile or USSD. | Health facilities never go dark without someone knowing. |

### Technical Foundation

| Requirement | Implementation |
|-------------|----------------|
| Offline-first | Flutter + sqflite caches 7 days of schedules, nearest 20 facilities |
| 2G/USSD ready | *123# gateway via Africa's Talking — works on any phone |
| WhatsApp Bot | Natural language queries with SMS fallback |
| Mobile Money | EcoCash/Paynow API stubs ready for Phase 2 P2P trading |
| AI Anomaly | Linear regression forecasts load probability; anomaly detection flags unusual facility status changes |
| Security | Six-ring model: TLS 1.3 → AES-256 → RBAC → mTLS (IoT) → AI → Compliance |
| Blockchain | Firestore hash-chain (proven in AgriLogix) for Phase 2 energy credit audit trail |

### Pilot Scope (Zimbabwe, 8 Weeks)

**Phase 1 — Immediate:**
- Load-shedding schedules for Harare, Bulawayo, Mutare, Masvingo
- 15 critical facilities tracked with daily status updates
- 5 verified solar installers on the marketplace
- USSD (*123#) live on all major networks (Econet, NetOne, Telecel)

**Metrics:**
- 1,000+ citizen registrations
- 500+ USSD sessions per week
- 95% uptime for schedule delivery
- < 30 minute status update lag for field reports

**Field Officer Network:**
- 20 trained field officers from local health authorities
- Each officer covers 3-5 facilities
- Status reporting target: twice daily per facility

### Ecosystem Integration

RenewBridge inherits from the Zimbabwe Digital Trust Ecosystem:

| Platform | Synergy |
|----------|---------|
| **Agri-Logix** | Shared farmer data for solar irrigation financing cross-sell |
| **Health-X** | Facility data feeds into Health-X supply chain visibility |
| **EduTrack** | School solar installations tracked via marketplace |
| **DigiTrust ID** | Single sign-on across all platforms |
| **ZiG Bridge** | Mobile money rails for future P2P energy trading |

### Budget Estimates (Pilot)

| Item | Cost (USD) |
|------|------------|
| Firebase Infrastructure | $500/month |
| Africa's Talking USSD | $0.05/session (~$500 for 10K sessions) |
| WhatsApp API | $0.05/message (~$500 for 10K messages) |
| Field Officer Stipends | $200/month × 20 = $4,000/month |
| Contingency | $1,500/month |
| **Total Monthly** | **~$7,000** |

### Success Criteria

1. **Adoption:** 1,000+ unique users on USSD or app by Week 8
2. **Data Quality:** 85%+ of tracked facilities updated daily
3. **Response Time:** Critical alerts delivered within 5 minutes of status change
4. **Satisfaction:** > 4/5 user rating on app stores and USSD feedback

### Next Steps

1. **Week 1:** Finalise Firebase project, deploy infrastructure
2. **Week 2:** Distribute APK to pilot users, activate USSD shortcode
3. **Week 3:** Train field officers, onboard initial 5 solar installers
4. **Week 4:** Go-live with full pilot in Harare and Bulawayo
5. **Week 8:** Review metrics, prepare Phase 2 (P2P energy trading)

### Contact

**Project Lead:** [Pardon Mahara]
**Technical Lead:** [Pardon Mahara]
**Ecosystem Director:** Zimbabwe Digital Trust Ecosystem

---

*"Energy resilience is not a luxury — it is a right. RenewBridge ensures no hospital, no school, no community faces the dark alone."*
