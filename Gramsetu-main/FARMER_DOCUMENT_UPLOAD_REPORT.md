# FARMER DOCUMENT UPLOAD ASSISTANT REPORT
## Voice-Guided Mobile Document Capture, Validation & Persistence Engine
**Platform**: GRAM-SETU AI  
**Module**: Sarkar Setu Document Upload Assistant  
**Date**: 20 November 2026  
**Status**: Fully Implemented & Verified  

---

## 1. Executive Summary
Rural farmers frequently struggle with uploading documents for government applications due to:
1. Difficulty identifying required documents (e.g. difference between Pahani/RTC and Khata extract).
2. Poor camera focus, glare, or skewed captures that cause rejection on government portals.
3. Complex mobile file system navigation.

Gram-Setu AI solves this through a **Voice-Guided Document Assistant** that guides the farmer orally in Kannada, Hindi, or English, opens the camera directly, validates document parameters, and tracks upload verification status.

---

## 2. Document Types & Spoken Voice Instructions

| Document Type | Kannada Title | Spoken Camera Prompt (Kannada) | Accepted Formats |
|---|---|---|---|
| **Pahani / RTC (ಪಹಣಿ)** | ಭೂ ಪಹಣಿ (RTC ದಾಖಲೆ) | *"ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪಹಣಿ (RTC) ದಾಖಲೆಯನ್ನು ಸಮತಟ್ಟಾದ ಜಾಗದಲ್ಲಿಟ್ಟು, ಎಲ್ಲಾ ನಾಲ್ಕು ಮೂಲೆಗಳು ಕಾಣುವಂತೆ ಸ್ಪಷ್ಟವಾಗಿ ಫೋಟೋ ತೆಗೆದುಕೊಳ್ಳಿ."* | JPG, PNG, PDF (< 10MB) |
| **Aadhaar Card (ಆಧಾರ್)** | ಆಧಾರ್ ಕಾರ್ಡ್ | *"ನಿಮ್ಮ ಆಧಾರ್ ಕಾರ್ಡ್‌ನ ಮುಂಭಾಗದ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆದುಕೊಳ್ಳಿ. ಹೆಸರು ಮತ್ತು ಸಂಖ್ಯೆ ಸ್ಪಷ್ಟವಾಗಿರಬೇಕು."* | JPG, PNG, PDF (< 10MB) |
| **Bank Passbook (ಪಾಸ್‌ಬುಕ್)** | ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಮೊದಲ ಪುಟ | *"ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್‌ನ ಮೊದಲ ಪುಟ, ಖಾತೆ ಸಂಖ್ಯೆ ಮತ್ತು IFSC ಕೋಡ್ ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣುವಂತೆ ಫೋಟೋ ತೆಗೆಯಿರಿ."* | JPG, PNG, PDF (< 10MB) |
| **Caste / Income Certificate**| ಜಾತಿ / ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ | *"ಹೆಚ್ಚಿನ ಸಬ್ಸಿಡಿ ಪಡೆಯಲು ನಿಮ್ಮ ಆರ್.ಡಿ. ಸಂಖ್ಯೆ (RD Number) ಇರುವ ಜಾತಿ ಅಥವಾ ಆದಾಯ ಪ್ರಮಾಣಪತ್ರದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ."* | JPG, PNG, PDF (< 10MB) |

---

## 3. Upload & Validation Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Farmer as Farmer
    participant UI as Mobile App (Sarkar Setu)
    participant Speech as Expo-Speech (Audio Voice)
    participant Camera as Device Camera / Picker
    participant API as FastAPI Backend (/sarkar/upload-doc)
    participant DB as SQLite (farmer_scheme_documents)

    Farmer->>UI: Taps "Upload Document" for Scheme
    UI->>Speech: Speaks document guidelines in Kannada/Hindi/English
    Farmer->>UI: Selects "Take Photo" or "Choose File"
    UI->>Camera: Launches camera with frame guidelines
    Camera-->>UI: Captured Image / Document
    UI->>API: Multipart POST /sarkar/upload-doc (phone, scheme_id, doc_type, file)
    API->>API: Validate MIME (image/jpeg, image/png, application/pdf) & size <= 10MB
    API->>API: Generate unique file path in uploads/scheme_docs/
    API->>DB: INSERT INTO farmer_scheme_documents (status='PENDING')
    API-->>UI: Return upload confirmation & verification_status='PENDING'
    UI-->>Farmer: Visual green checkmark + spoken success readout
```

---

## 4. Backend Endpoints & Database Schema

### Table: `farmer_scheme_documents`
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

### Endpoints
1. `POST /sarkar/upload-doc`:
   - Inputs: `file: UploadFile`, `phone: Form(...)`, `scheme_id: Form(...)`, `document_type: Form(...)`.
   - Security checks: Filename sanitization, extension whitelisting (`.jpg`, `.jpeg`, `.png`, `.pdf`), file size enforcement (max 10,485,760 bytes).
2. `GET /sarkar/documents`:
   - Inputs: `phone: str`, `scheme_id: Optional[str]`.
   - Returns: List of uploaded documents for the farmer with real-time verification statuses.
3. `DELETE /sarkar/documents/{document_id}`:
   - Removes physical file from disk and deletes record from database.
4. `GET /sarkar/documents/{document_id}/view`:
   - Returns streamable `FileResponse` for in-app thumbnail preview and inspection.

---

## 5. Verification Status Lifecycle
- **`PENDING` (ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ / प्रक्रिया में)**: Document received and queued for automated clarity checking and operator confirmation.
- **`VERIFIED` (ದೃಢೀಕರಿಸಲಾಗಿದೆ / सत्यापित)**: Document successfully validated; ready for direct forwarding to government portal.
- **`REJECTED` (ಮರು-ಅಪ್‌ಲೋಡ್ ಅಗತ್ಯ / अस्वीकृत)**: Document blurry, truncated, or illegible; farmer receives a spoken voice prompt detailing what needs correction.
