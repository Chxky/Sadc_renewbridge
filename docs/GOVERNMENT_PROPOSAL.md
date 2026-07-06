# SADC RenewBridge — Government Proposal

## Public-Private Partnership for National Energy Resilience

**Submitted to:** Ministry of Energy & Power Development, Ministry of Health & Child Care, Ministry of ICT  
**Prepared by:** Pardon Mahara & NextlyTech  
**Date:** July 2026 | **Classification:** Official Confidential

---

## Executive Summary

SADC RenewBridge is a proposed **National Energy Resilience Platform** operating under a Public-Private Partnership (PPP) framework. The platform addresses three critical government priorities:

1. **Real-time load-shedding communication** to citizens — reducing economic disruption
2. **Verified solar installer marketplace** — accelerating the distributed solar transition
3. **Critical infrastructure monitoring** — ensuring hospitals, clinics, schools, and water facilities maintain backup power

**Proposed Structure:** MoU between MoE, MoHCC, MoICT, and NextlyTech. Government provides regulatory backing and field officer access; NextlyTech provides technology platform, deployment, and operations.

---

## 1. The Problem (Government Perspective)

### 1.1 Communication Gap

- ZESA publishes load-shedding schedules via PDF and Twitter — inaccessible to 60%+ of citizens
- No real-time updates when schedules change (breakdowns, rain, generator restarts)
- Citizens waste **2-4 hours/day** planning around load-shedding — lost productivity equals **$400M+ annually**
- Emergency services cannot plan reliably

### 1.2 Solar Transition Chaos

- Unregulated solar installers proliferate — **60% of installations fail** within 2 years
- No centralized directory of verified installers
- Citizens overpay by **30-50%** due to lack of price transparency
- Grid defection accelerates without coordinated integration — destabilizing the national grid

### 1.3 Health & Safety Blind Spots

- **40% of hospitals** lack documented backup power status
- MoHCC relies on paper-based, monthly reporting — data is **30-90 days stale**
- When a rural clinic's solar battery dies, **no one knows for days or weeks**
- Vaccine cold chain breaches go undetected until stock is already compromised
- **15-20% of vaccines lost annually** due to power-related cold chain failure

### 1.4 ESG & International Obligations

- Zimbabwe is signatory to Paris Agreement, Sustainable Development Goals (SDG 7 — Affordable & Clean Energy, SDG 3 — Good Health, SDG 11 — Sustainable Cities)
- World Bank/Zimbabwe Energy Sector Investment Program requires transparent energy data
- SADC Renewable Energy Strategy mandates cross-border energy information sharing

---

## 2. The Solution: Government Module

### 2.1 Citizen-Facing Services

| Service | Channel | Government Benefit |
|---------|---------|-------------------|
| Load-Shedding Schedule | USSD *123#, WhatsApp, App, SMS | Reduced public complaints by 60% |
| Solar Installer Directory | App, Web, WhatsApp | Formalizes informal sector; tax compliance |
| Facility Status Reporting | USSD, Field Officer App | Real-time MoHCC visibility |
| Emergency Alerts | SMS (govt priority broadcast) | Mass notification in < 30 seconds |

### 2.2 Government Dashboard

A dedicated **National Command Console** provides:

- **Real-time map** of all 1,500+ tracked facilities with power status
- **Heat maps** of load-shedding impact by district
- **Alert dashboard** for critical facility failures (escalation to district/provincial/national)
- **Downloadable reports** in PDF, Excel, GeoJSON for ministerial briefings
- **Trend analysis** — week-over-week, month-over-month facility readiness
- **Budget planning** — which facilities need generator repairs, solar upgrades, battery replacements

### 2.3 Integration with National Systems

| Government System | Integration Method | Data Exchanged |
|------------------|-------------------|----------------|
| MoHCC Health Information System | API (REST) | Facility status, alerts |
| ZETDC SCADA (future) | API | Live grid status |
| Civil Protection | SMS/Siren API | Emergency broadcasts |
| National Statistics | Data Export | Impact metrics |
| SADC Energy Pool | GeoJSON/CSV Export | Regional reporting |

---

## 3. PPP Operating Model

### 3.1 Government Responsibilities

| Responsibility | Ministry | Annual Cost (Est.) |
|---------------|----------|-------------------|
| USSD Shortcode licensing | MoICT | $5,000 |
| Field officer stipends (20 officers) | MoHCC/MoE | $60,000 |
| Regulatory oversight & data access | MoE | In-kind |
| Facility access coordination | MoHCC | In-kind |

### 3.2 NextlyTech Responsibilities

| Responsibility | Value |
|----------------|-------|
| Platform development & maintenance | $200,000/yr (in-kind initially) |
| Hosting & infrastructure | $60,000/yr |
| USSD/SMS gateway costs | $120,000/yr (at scale) |
| 24/7 technical support | In-kind |
| Training & documentation | In-kind |

### 3.3 Revenue Share (Proposed)

| Revenue Source | Government Share | NextlyTech Share |
|---------------|-----------------|------------------|
| B2G SaaS (other ministries) | 20% | 80% |
| Installer premium listings | 10% | 90% |
| Data API licensing | 15% | 85% |
| NGO/Donor contracts | 5% | 95% |

---

## 4. Pilot Proposal (8 Weeks, $56,000)

### 4.1 Pilot Geography

| City | Population | Facilities | Field Officers |
|------|------------|------------|----------------|
| Harare | 2.5M | 8 facilities | 8 |
| Bulawayo | 1.5M | 6 facilities | 6 |
| Mutare | 500K | 6 facilities | 6 |

### 4.2 Pilot Budget

| Item | Cost | Source |
|------|------|--------|
| USSD shortcode (3 months) | $1,500 | Government |
| Field officer stipends (20 x 8 weeks) | $32,000 | Government |
| Infrastructure & hosting | $4,000 | NextlyTech |
| USSD/session costs (8 weeks) | $6,500 | NextlyTech |
| Software & operations | $10,000 | NextlyTech |
| Community engagement | $2,000 | NextlyTech |
| **Total** | **$56,000** | |

### 4.3 Pilot Deliverables

- **Week 4:** USSD *123# live in Harare, Bulawayo
- **Week 6:** WhatsApp bot active; Mutare live
- **Week 8:** 1,000+ users, 20 facilities tracked, full metrics report
- **Target KPIs:** 90% uptime, <15-min alert delivery, 4/5 user rating

---

## 5. Benefits to Government

### 5.1 Tangible Benefits

| Benefit | Annual Value (Est.) |
|---------|---------------------|
| Reduced public complaint volume | $500K saved in call center costs |
| Vaccine loss prevention | $2M saved |
| Business productivity recovery | $200M GDP contribution |
| Solar transition acceleration | $100M in clean energy investment |
| Disaster response improvement | $30M in avoided damage |
| **Total** | **$332.5M+** |

### 5.2 Intangible Benefits

- **Transparency:** Citizens know when power is on/off and why
- **Trust:** Government demonstrates proactive crisis management
- **Data-driven policy:** Which areas need grid upgrades? Which clinics need backup?
- **Regional leadership:** Zimbabwe becomes SADC's first integrated energy resilience platform
- **SDG compliance:** Measurable progress on SDG 3, 7, 11, 13

---

## 6. Legal & Compliance Framework

### 6.1 Data Protection

- Personal data (phone, name, location) encrypted at rest and in transit
- Data stored on Zimbabwe-resident Firebase instance (or equivalent local hosting)
- No data shared with third parties without explicit consent
- Compliance with Zimbabwe Data Protection Act & SADC Model Law

### 6.2 Service Level Agreement

| Metric | Target |
|--------|--------|
| Platform uptime | 99.5% |
| Alert delivery time | < 30 seconds |
| Incident response | < 1 hour (business hours) |
| Escalation to ministry | < 15 minutes for critical alerts |
| Data backup | Daily, 7-year retention |

### 6.3 Intellectual Property

- Platform code: NextlyTech (open-source core under AGPL)
- Government data: Government of Zimbabwe
- Aggregated/anonymized metrics: Shared ownership
- Branding & UI: Co-branded (Government + SADC RenewBridge)

---

## 7. Next Steps

| Step | Action | Responsible | Timeline |
|------|--------|-------------|----------|
| 1 | Initial meeting with MoE ICT Directorate | NextlyTech | Week 1 |
| 2 | Submit formal proposal | NextlyTech | Week 1 |
| 3 | MoU signing (Government + NextlyTech) | MoE Legal | Week 2-3 |
| 4 | USSD shortcode application | MoICT | Week 2-3 |
| 5 | Field officer selection | MoHCC/MoE | Week 3-4 |
| 6 | Pilot launch | Joint | Week 4-5 |
| 7 | National rollout decision | Cabinet | Month 3 |

---

*"This is not a procurement. This is a partnership — for resilience, for prosperity, for every Zimbabwean who deserves to know when the lights will come back on."*

**Contact:**  
Pardon Mahara — nextly@zohomail.com  
Platform Demo: https://admin-dashboard-gray-alpha.vercel.app/
