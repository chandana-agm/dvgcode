# DATABASE AND API CHANGES REPORT
## Schema Migrations, REST API Endpoints & Multilingual Schemas Dataset
**Platform**: GRAM-SETU AI  
**Database**: SQLite (`backend/gramsetu.db`)  
**Backend Framework**: FastAPI (`backend/main.py`)  
**Migration Scripts**: `backend/migrate_sarkar_ledger.py`, `backend/enhance_schemes_data.py`  
**Date**: 20 November 2026  

---

## 1. SQLite Database Schema Migrations

Five new/updated database tables were migrated into `backend/gramsetu.db` without altering existing tables (`contracts`, `users`, `cold_storage_facilities`, `transporters`, etc.).

### 1. `farmer_scheme_profiles`
Stores language preference, location hierarchy, acreage, and onboarding status.
```sql
CREATE TABLE IF NOT EXISTS farmer_scheme_profiles (
    phone TEXT PRIMARY KEY,
    farmer_name TEXT DEFAULT 'Farmer',
    preferred_language TEXT DEFAULT 'kn-IN',
    state TEXT DEFAULT 'Karnataka',
    district TEXT DEFAULT 'Dharwad',
    taluk TEXT DEFAULT 'Hubballi',
    village TEXT DEFAULT 'Varur',
    primary_crop TEXT DEFAULT 'Tomato',
    landholding_acres REAL DEFAULT 2.0,
    landholding_category TEXT DEFAULT '1 to 2 acres',
    irrigation_type TEXT DEFAULT 'Rainfed',
    farmer_category TEXT DEFAULT 'Small Farmer',
    priorities TEXT DEFAULT '[]',
    onboarding_completed INTEGER DEFAULT 0,
    voice_guidance_enabled INTEGER DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
```

### 2. `scheme_notifications`
Stores active 3-language scheme notifications with localized titles, summaries, and speech text.
```sql
CREATE TABLE IF NOT EXISTS scheme_notifications (
    id TEXT PRIMARY KEY,
    scheme_id TEXT NOT NULL,
    target_state TEXT DEFAULT 'Karnataka',
    target_district TEXT,
    target_crop TEXT,
    title_en TEXT NOT NULL,
    title_kn TEXT NOT NULL,
    title_hi TEXT NOT NULL,
    desc_en TEXT NOT NULL,
    desc_kn TEXT NOT NULL,
    desc_hi TEXT NOT NULL,
    speech_en TEXT NOT NULL,
    speech_kn TEXT NOT NULL,
    speech_hi TEXT NOT NULL,
    department TEXT NOT NULL,
    official_portal TEXT NOT NULL,
    published_at TEXT NOT NULL,
    expires_at TEXT,
    is_active INTEGER DEFAULT 1
);
```

### 3. `farmer_notification_reads`
Maintains per-farmer read receipts for scheme notifications.
```sql
CREATE TABLE IF NOT EXISTS farmer_notification_reads (
    notification_id TEXT NOT NULL,
    farmer_phone TEXT NOT NULL,
    is_read INTEGER DEFAULT 1,
    read_at TEXT NOT NULL,
    PRIMARY KEY (notification_id, farmer_phone)
);
```

### 4. `farmer_scheme_documents`
Tracks uploaded farmer verification documents, file paths, and verification status.
```sql
CREATE TABLE IF NOT EXISTS farmer_scheme_documents (
    id TEXT PRIMARY KEY,
    phone TEXT NOT NULL,
    scheme_id TEXT NOT NULL,
    document_type TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT,
    file_size INTEGER,
    verification_status TEXT DEFAULT 'PENDING',
    rejection_reason TEXT,
    uploaded_at TEXT NOT NULL,
    verified_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_farmer_docs_phone ON farmer_scheme_documents(phone);
```

### 5. `agreement_verifications`
Stores immutable platform-generated digital verification seals for Satya Ledger.
```sql
CREATE TABLE IF NOT EXISTS agreement_verifications (
    agreement_id TEXT PRIMARY KEY,
    sha256_digest TEXT NOT NULL,
    verification_status TEXT DEFAULT 'VERIFIED_DUAL_CONSENT',
    verification_url TEXT NOT NULL,
    created_at TEXT NOT NULL
);
```

---

## 2. API Endpoints Catalog

### Sarkar Setu Router (`backend/routers/sarkar_setu.py`)

| Method | Endpoint Path | Query / Body Parameters | Purpose |
|---|---|---|---|
| `GET` | `/sarkar/locations/karnataka` | None | Returns verified Karnataka districts with Kannada & Hindi labels and taluks. |
| `GET` | `/sarkar/crops` | None | Returns 12 visual crop cards with icons, colors, and 3-language names. |
| `GET` | `/sarkar/schemes` | `land`, `gender`, `district`, `crop`, `category`, `irrigation`, `lang` | Evaluates eligibility and returns 4-tier categorized schemes with dynamic spoken explanations. |
| `POST` | `/sarkar/profile` | JSON: `SaveFarmerProfileRequest` | Saves farmer language, location, crop, and voice guidance preferences. |
| `GET` | `/sarkar/profile` | `phone: str` | Retrieves saved farmer profile and preferences. |
| `GET` | `/sarkar/notifications` | `phone`, `district`, `crop`, `lang` | Returns active notifications matching farmer profile with unread count. |
| `POST` | `/sarkar/notifications/{id}/read` | JSON: `NotificationReadRequest` | Marks notification as read by farmer. |
| `GET` | `/sarkar/onboarding` | `phone: str` | Checks if farmer has completed the onboarding introduction walkthrough. |
| `POST` | `/sarkar/onboarding/complete` | JSON: `OnboardingCompleteRequest` | Marks onboarding walkthrough as completed in database. |
| `POST` | `/sarkar/upload-doc` | Multipart Form: `file`, `phone`, `scheme_id`, `document_type` | Uploads and validates farmer documents (< 10MB). |
| `GET` | `/sarkar/documents` | `phone: str`, `scheme_id: Optional[str]` | Lists uploaded documents with real-time verification status. |
| `DELETE` | `/sarkar/documents/{id}` | None | Removes document and deletes physical file. |
| `GET` | `/sarkar/documents/{id}/view` | None | Streams document file response for in-app preview. |

### Satya Ledger Router (`backend/routers/satya_ledger.py`)

| Method | Endpoint Path | Changes Made |
|---|---|---|
| `GET` | `/satya_ledger/audio/{contract_id}` | Fixed HTTP 200 JSON bug: now strictly raises HTTP 404 (Not Found) or HTTP 410 (Gone). Correct MIME streaming (`audio/mp4`). |
| `POST` | `/satya_ledger/create` | Preserved cryptographic SHA-256 generation and mutual dual-consent record. |
| `GET` | `/satya_ledger/contracts/{id}/pdf` | Updated `generate_satya_ledger_pdf` to render truthful "Platform Digital Verification Mark" instead of court/notary simulation. |

---

## 3. Dataset Audit (`backend/data/schemes.json`)
- Upgraded 20 agricultural schemes with full multilingual field mapping.
- Added official departmental attribution (Ministry of Agriculture, Department of Horticulture GoK, etc.).
- Included official portal URLs and last-verified timestamps (`2026-11-20`).
- Validated with `test_sarkar_ledger_integration.py` for schema completeness.
