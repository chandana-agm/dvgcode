# GRAM-SETU AI — TARGETED BUG AUDIT REPORT

**Date:** 2026-11-09  
**Platform:** FastAPI Python Backend & React Native Expo Mobile App  
**Scope:** Multilingual Database Voice Assistant, Transport Connect Logistics, & Satya Ledger Hardware Biometrics

---

## 1. Executive Summary

This targeted audit investigated and resolved critical functional defects across three core pillars of **Gram-Setu AI**:
1. **Multilingual Voice Recognition & Database-Driven Chatbot**: Eliminated language guessing and simulated responses by enforcing script-based Unicode detection and strict database queries against verified tables.
2. **Transport Connect — Reserved "My Transit Trips"**: Fixed a backend crash (`UnboundLocalError`) in booking retrieval, reconciled address mapping, added cancellation capability, and enriched the mobile view with anti-theft OTPs.
3. **Satya Ledger — Real Hardware Fingerprint Authentication**: Replaced insecure frontend booleans and dummy tokens with genuine device hardware biometric checks (`expo-local-authentication`) backed by short-lived cryptographic nonce challenges (`POST /ledger/biometric/challenge` and `/verify-challenge`).

---

## 2. Deep-Dive Issue Audits

### Pillar 1: Multilingual Voice Assistant & Chatbot
* **Problem**: Chatbot was providing simulated fallback responses or defaulting to Kannada/English regardless of user input. Responses were not dynamically linked to real database tables (`prices`, `storage_facilities`, `transport_vehicles`, `sarkar_schemes`).
* **Root Cause**:
  - Language detection relied on naive keyword checks without Unicode block classification.
  - Queries did not perform relational lookups against structured tables.
  - Missing standardized agricultural knowledge base table.
* **Affected Files**:
  - `backend/database.py`
  - `backend/routers/swar_setu.py`
  - `mobile/app/swar.tsx`
* **Required Correction**:
  - Create table `agricultural_knowledge_base` with multilingual columns (`keywords_kn`, `keywords_hi`, `keywords_en`, `answer_kn`, `answer_hi`, `answer_en`).
  - Implement deterministic Unicode range language detection (`\u0C80-\u0CFF` for Kannada, `\u0900-\u097F` for Hindi, ASCII/Latin for English).
  - Implement strict database-only response engine: query `agricultural_knowledge_base`, `prices`, `storage_facilities`, `transport_vehicles`. If unverified, return honest localized fallback.
  - Create `POST /swar/chat` endpoint and upgrade mobile UI with text chat bubbles, speech playback (`expo-speech`), and multilingual chips.
* **Test Case**:
  - Verify Kannada ("ಇಂದು ಆಲೂಗಡ್ಡೆ ಬೆಲೆ ಎಷ್ಟು?"), Hindi ("आज आलू का भाव कितना है?"), English ("What is today's potato price?"), and unknown query in `backend/test_multilingual.py`.

---

### Pillar 2: Transport Connect — Reserved "My Transit Trips"
* **Problem**: Farmers navigating to "My Transit Trips" encountered empty trip lists or HTTP 500 crashes (`UnboundLocalError: cannot access local variable 'district'`).
* **Root Cause**:
  - Legacy code inside `get_farmer_bookings` referenced variables `district` and `vehicle_type` that were not parameters of the function.
  - Column name discrepancies: Database stored `pickup_location` and `total_fare`, whereas the mobile frontend expected `pickup_address`, `drop_address`, and `estimated_fare`.
  - Phone numbers stored with different formatting (+91 prefix vs raw 10 digits) caused exact string equality matches to fail.
  - Missing cancellation endpoint for farmers wishing to cancel pending trips.
* **Affected Files**:
  - `backend/routers/transport.py`
  - `mobile/app/transport.tsx`
* **Required Correction**:
  - Removed undefined variable references in `get_farmer_bookings`.
  - Added regex phone normalization matching last 10 digits.
  - Aliased SQLite columns (`pickup_location AS pickup_address`, `total_fare AS estimated_fare`).
  - Added `POST /transport/bookings/{booking_id}/cancel`.
  - Enhanced mobile screen with status filter pills (All, Assigned, In Transit, Delivered, Cancelled), anti-theft OTP security card, and pull-to-refresh.
* **Test Case**:
  - Vehicle listing -> Transit booking -> Retrieve "My Transit Trips" -> Cancellation -> Re-verify status in `backend/test_transport_flow.py`.

---

### Pillar 3: Satya Ledger — Hardware Biometric Authentication
* **Problem**: Biometric authentication on the mobile client was simulated using `Date.now()` string tokens without server-side verification, leaving digital agreements vulnerable to repudiation.
* **Root Cause**:
  - The client simply set `isCustomerAuthenticated = true` and generated client-side token `AUTH_BIO_${Date.now()}`.
  - The backend `create_contract` endpoint had no mechanism to verify whether biometric authentication was genuinely validated by hardware.
  - No server-side cryptographic challenge-response protocol existed to prevent replay attacks.
* **Affected Files**:
  - `backend/database.py`
  - `backend/routers/satya_ledger.py`
  - `mobile/app/ledger.tsx`
* **Required Correction**:
  - Created table `biometric_auth_challenges` (`challenge_id`, `user_phone`, `nonce`, `status`, `server_token`, `expires_at`).
  - Added `POST /ledger/biometric/challenge` issuing 16-byte cryptographic random nonces with 5-minute expiration windows.
  - Added `POST /ledger/biometric/verify-challenge` verifying device authentication, checking expiration, generating signed server token `BIO-HW-...`, and logging to `agreement_audit_logs`.
  - Enforced server token validation in `create_contract`: agreements claiming `BIOMETRIC_FINGERPRINT_VERIFIED` must provide a verified server challenge token, which is then atomically consumed.
  - Upgraded `mobile/app/ledger.tsx` to check device sensor availability (`hasHardwareAsync()`, `isEnrolledAsync()`), request server challenge, trigger native sensor, verify with backend, or gracefully fall back to PIN.
* **Test Case**:
  - Challenge generation -> Verification -> Replay rejection -> Expiration rejection -> Contract creation with biometric token -> Challenge token consumption in `backend/test_biometrics_and_chat.py`.
