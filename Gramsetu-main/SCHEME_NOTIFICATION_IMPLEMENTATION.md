# SCHEME NOTIFICATION IMPLEMENTATION REPORT
## Personalized, 3-Language Agricultural Scheme Notification System
**Platform**: GRAM-SETU AI  
**Scope**: Mobile Header Bell, Notification Drawer, Backend Alerts Engine  
**Date**: 20 November 2026  
**Status**: Implemented, Seeded & Verified  

---

## 1. Overview & Objectives
Farmers often miss critical subsidy application deadlines (e.g. PMFBY crop insurance cutoff dates, PM-KISAN e-KYC deadlines) because notifications are sent via text SMS in English or bureaucratic terminology.

Gram-Setu AI introduces **3-Language Voice-Enabled Scheme Notifications**:
- Notifications are localized into **Kannada**, **Hindi**, and **English**.
- Each notification includes an accompanying **Speech Script** so illiterate farmers can tap the speaker button to listen to the alert.
- Notifications are filtered by district, crop, and farmer preferences.
- Unread status is tracked persistently per farmer.

---

## 2. Notification Data Model & Database Schema

### Table: `scheme_notifications`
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

### Table: `farmer_notification_reads`
```sql
CREATE TABLE IF NOT EXISTS farmer_notification_reads (
    notification_id TEXT NOT NULL,
    farmer_phone TEXT NOT NULL,
    is_read INTEGER DEFAULT 1,
    read_at TEXT NOT NULL,
    PRIMARY KEY (notification_id, farmer_phone)
);
```

---

## 3. Seeded Active Notifications

### Notification 1: PMFBY Tomato Crop Insurance Enrollment Alert
- **Department**: Department of Agriculture & Farmers Welfare, GoK
- **Portal**: [pmfby.gov.in](https://pmfby.gov.in)
- **Kannada Title**: ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ: ಟೊಮೆಟೊ ಬೆಳೆ ವಿಮೆ ನೋಂದಣಿ ಅಂತಿಮ ದಿನಾಂಕ
- **Kannada Speech**: *"ರೈತ ಬಾಂಧವರೇ ಗಮನಿಸಿ! ಧಾರವಾಡ ಮತ್ತು ಬೆಳಗಾವಿ ಜಿಲ್ಲೆಯ ಟೊಮೆಟೊ ಬೆಳೆಗಾರರಿಗೆ ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ ನೋಂದಣಿಗೆ ಕೇವಲ 5 ದಿನಗಳು ಬಾಕಿ ಇವೆ. ಬೆಳೆ ಹಾನಿ ನಷ್ಟ ತಪ್ಪಿಸಲು ಇಂದೇ ಕೇವಲ 2% ಪ್ರೀಮಿಯಂ ಪಾವತಿಸಿ ನೋಂದಾಯಿಸಿಕೊಳ್ಳಿ."*
- **Hindi Title**: प्रधानमंत्री फसल बीमा योजना: टमाटर फसल बीमा नामांकन अंतिम तिथि
- **Hindi Speech**: *"किसान भाई ध्यान दें! टमाटर की फसल को प्राकृतिक आपदाओं से सुरक्षित करने के लिए फसल बीमा में नामांकन की अंतिम तिथि नज़दीक है। केवल 2% प्रीमियम देकर आज ही अपनी फसल का बीमा कराएं।"*
- **English Title**: PMFBY: Tomato Crop Insurance Final Enrollment Deadline
- **English Speech**: *"Attention farmers! The enrollment deadline for Tomato crop insurance under PMFBY closes in 5 days. Protect against climate risk for just 2% premium."*

### Notification 2: PM-KISAN 17th Installment Release
- **Department**: Ministry of Agriculture & Farmers Welfare
- **Portal**: [pmkisan.gov.in](https://pmkisan.gov.in)
- **Kannada Title**: ಪಿಎಂ-ಕಿಸಾನ್ 17ನೇ ಕಂತಿನ ₹2,000 ಹಣ ರೈತರ ಖಾತೆಗೆ ಜಮಾ
- **Kannada Speech**: *"ಪಿಎಂ-ಕಿಸಾನ್ ಯೋಜನೆಯ 17ನೇ ಕಂತಿನ ಎರಡು ಸಾವಿರ ರೂಪಾಯಿ ಹಣವನ್ನು ಅರ್ಹ ರೈತರ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ನೇರವಾಗಿ ಜಮಾ ಮಾಡಲಾಗಿದೆ. ನಿಮ್ಮ ಖಾತೆ ಪರಿಶೀಲಿಸಿ."*
- **Hindi Title**: पीएम-किसान 17वीं किस्त: ₹2,000 सीधे बैंक खाते में भेजे गए
- **Hindi Speech**: *"पीएम-किसान योजना की 17वीं किस्त की ₹2,000 की राशि किसानों के बैंक खातों में जमा कर दी गई है। अपनी राशि की स्थिति जांचें।"*
- **English Title**: PM-KISAN: 17th Installment of ₹2,000 Disbursed
- **English Speech**: *"The 17th installment of ₹2,000 under PM-KISAN has been successfully credited to Aadhaar-linked farmer bank accounts."*

### Notification 3: Raitha Siri Millet Incentive Disbursement
- **Department**: Karnataka State Agriculture Department
- **Portal**: [raitamitra.karnataka.gov.in](https://raitamitra.karnataka.gov.in)
- **Kannada Title**: ರೈತ ಸಿರಿ ಯೋಜನೆ: ಸಿರಿಧಾನ್ಯ ಬೆಳೆಗಾರರಿಗೆ ಹೆಕ್ಟೇರ್‌ಗೆ ₹10,000 ಪ್ರೋತ್ಸಾಹಧನ
- **Kannada Speech**: *"ಕರ್ನಾಟಕ ರೈತ ಸಿರಿ ಯೋಜನೆಯಡಿ ಸಿರಿಧಾನ್ಯ ಬೆಳೆದ ರೈತರಿಗೆ ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ ಹತ್ತು ಸಾವಿರ ರೂಪಾಯಿ ನೇರ ಪ್ರೋತ್ಸಾಹಧನ ವಿತರಣೆ ಆರಂಭವಾಗಿದೆ."*
- **Hindi Title**: रैथा सिरी योजना: बाजरा/मिलेट्स किसानों को ₹10,000 प्रति हेक्टेयर प्रोत्साहन
- **Hindi Speech**: *"कर्नाटक रैथा सिरी योजना के तहत मिलेट्स की खेती करने वाले किसानों को ₹10,000 प्रति हेक्टेयर की प्रोत्साहन राशि जारी की गई है।"*
- **English Title**: Raitha Siri Scheme: ₹10,000/Hectare Incentive for Millet Growers
- **English Speech**: *"The Government of Karnataka has commenced disbursement of ₹10,000 per hectare incentive under Raitha Siri for certified millet growers."*

---

## 4. Mobile Integration & User Experience
1. **Header Bell**: The home screen displays an unread notification count badge (e.g. `3`).
2. **Interactive Drawer**: Clicking the bell opens a slide-up modal presenting notification cards.
3. **Voice Playback**: Each card has an audio speaker button. Tapping it invokes `expo-speech` in the active language (`kn-IN`, `hi-IN`, `en-IN`).
4. **Mark As Read**: Clicking "Mark as Read" immediately triggers `POST /sarkar/notifications/{id}/read` and updates the unread badge in real-time.
5. **Direct Navigation**: Clicking "View Scheme" immediately opens Sarkar Setu with that specific scheme selected.
