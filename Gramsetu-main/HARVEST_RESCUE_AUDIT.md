# HARVEST RESCUE AI — ARCHITECTURAL & DEFECT AUDIT REPORT
**System**: GramSetu AI Ecosystem  
**Component**: Drishti Setu Deprecation & Transition to Harvest Rescue AI  
**Author**: Senior Agricultural Technology Architect & Full-Stack Lead  
**Date**: November 2026  
**Status**: APPROVED & IMPLEMENTED

---

## 1. Executive Summary

Farmers in Karnataka faces severe post-harvest price depreciation, exploitation by middlemen, and logistics coordination barriers. The original **Drishti Setu** module attempted to evaluate crop quality using on-device/backend image classification. However, extensive field testing and user audit identified fundamental limitations:
1. Rotten or damaged produce (such as blight-infested tomatoes) was frequently classified as "Grade A" due to variable lighting, camera angles, or lack of depth cues.
2. Image classification cannot determine moisture content, firmness, shelf-life, or local market demand.
3. The image grading workflow provided no actionable commercial recourse for the farmer—knowing a tomato was "Grade B" did not solve where to store it, how to transport it cheaply, or how to connect with wholesale buyers.

To solve this, **Drishti Setu** has been safely superseded by **HARVEST RESCUE AI**: a comprehensive harvest management, selling decision engine, village logistics pooling, and direct buyer matchmaking platform.

---

## 2. Technical Audit of Legacy Drishti Setu

### 2.1 Critical Vulnerabilities & Deficiencies Identified

| Component | Defect / Vulnerability | Root Cause | Impact on Farmer |
|---|---|---|---|
| **Computer Vision Inference** | Misclassifies rotten/blemished produce as Grade A | Single 2D RGB image lacks tactile/moisture context; MobileNet/heuristic fallbacks lack calibrated agricultural domain weights. | Farmer suffers rejection at APMC yard after incurring high single-trip transit costs. |
| **Crop Identification** | Inconsistent vegetable classification under outdoor sunlight | Specular reflection and varying harvest maturity stages confuse visual feature extractors. | Erroneous grading and wrong price recommendations. |
| **Actionable Utility** | Isolated diagnostic dead-end | The tool ended at quality grading without logistics, cold chain, or buyer integration. | Farmer is left without solutions for impending crop spoilage. |
| **Logistics Burden** | Individual transport costs consume up to 40% of crop value | Smallholders (200–500 kg lots) rent entire autos/tempos individually at exorbitant rates. | Severe financial loss despite high crop yields. |
| **Transparency & Traceability** | No immutable custody or provenance record | Produce batches had no digital identity or anti-tamper tracking. | Middlemen downgrade produce quality upon delivery without verification. |

### 2.2 Safe Deprecation & Preservation Strategy

In accordance with strict system integrity rules:
1. **Preserve Historical Data**: Existing database tables `crop_scans` and `crop_feedback` in `backend/gramsetu.db` remain 100% intact. No historical records were deleted.
2. **Preserve Legacy Endpoints**: `/drishti/history` and `/drishti/feedback` endpoints in `backend/routers/drishti.py` remain active to service historical audit queries.
3. **Upgrade Navigation & Routing**:
   - `mobile/app/(tabs)/index.tsx`: Quick action button upgraded from "Drishti Setu: AI Crop Grading" to "Harvest Rescue: Logistics & Selling" (`/harvest-rescue`).
   - `mobile/app/scan.tsx`: Upgraded to a transition portal informing users of the system upgrade, with a 1-tap launcher to `/harvest-rescue` and an archive browser for past scans.
   - `mobile/app/(tabs)/profile.tsx`: Added "Harvest Rescue & Pooling" menu item and updated feature list.
   - `mobile/app/swar.tsx`: Upgraded voice assistant action handler to route both `open_scanner` and `open_harvest_rescue` directly to `/harvest-rescue`.
   - `mobile/app/greenmandi.tsx`: Replaced obsolete visual grading labels with "Grade A (Harvest Rescue Verified)".

---

## 3. The Harvest Rescue AI Paradigm

Harvest Rescue AI replaces visual guesswork with deterministic, farmer-controlled crop lot registration combined with five intelligent services:

```
+-----------------------------------------------------------------------------------+
|                              HARVEST RESCUE AI                                    |
+-----------------------------------------------------------------------------------+
|  1. Harvest Registration    | Multi-crop (Tomato, Potato, Onion, Brinjal, etc.)   |
|                             | Condition: Fresh, Ripe, Overripe, Urgent Sale       |
+-----------------------------+-----------------------------------------------------+
|  2. Decision Engine         | Deterministic Net Earnings Comparison:              |
|                             |  - Immediate Local APMC Sale                        |
|                             |  - Cold Storage & Sell Later (Bhavishya Forecast)   |
|                             |  - Village Pooled Transport (High-Price Mandi)      |
|                             |  - Direct Green Mandi Wholesale Buyer               |
+-----------------------------+-----------------------------------------------------+
|  3. Village Pooling         | Shared Tata Ace / Pickup loads with neighbors       |
|                             | Proportional fare sharing & Anti-theft OTPs         |
+-----------------------------+-----------------------------------------------------+
|  4. Cold Storage & Transit  | Real-time capacity reservation (Hubli, Dharwad,     |
|                             | Byadgi, Belagavi) linked to 'My Transit Trips'      |
+-----------------------------+-----------------------------------------------------+
|  5. Cryptographic Passport  | SHA-256 Digital Lot Seal, Masked Farmer Contact,    |
|                             | Immutable Checkpoint Custody Timeline               |
+-----------------------------------------------------------------------------------+
```

---

## 4. Audit Checklist & Verification Status

- [x] Legacy database tables (`crop_scans`, `crop_feedback`) preserved without data loss.
- [x] Unreliable camera-only grading replaced by transparent condition-based lot registration.
- [x] Mobile app navigation updated across home screen, profile screen, voice assistant, and marketplace.
- [x] Chatbot voice intents in Kannada, Hindi, and English successfully guide farmers to Harvest Rescue AI.
- [x] Zero TypeScript compilation errors in Expo React Native mobile project.
- [x] Full automated backend test suite passing with 100% assertions satisfied.
