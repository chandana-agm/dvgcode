# SARKAR SETU IMPLEMENTATION REPORT
## Voice-First Government Scheme Assistant in Kannada, Hindi, and English
**Platform**: GRAM-SETU AI  
**Module**: Sarkar Setu (`/schemes`)  
**Date**: 20 November 2026  
**Status**: Verified & Production Ready  

---

## 1. Executive Summary
Sarkar Setu has been transformed from a static text list into an empathetic, voice-first digital assistant designed specifically for Indian smallholder farmers. The system caters to farmers who may have limited literacy, speak regional languages (`Kannada`, `Hindi`, `English`), and find traditional government portals confusing.

Key highlights:
- **Welcoming Voice Experience**: Friendly animated farmer companion avatar with 3 large language buttons (`ಕನ್ನಡ`, `हिंदी`, `English`), volume readout, and clear speech synthesis.
- **Conversational 6-Step Wizard**: Breaks eligibility discovery into bite-sized, visual questions (District, Taluk, Primary Visual Crop, Landholding Category, Irrigation Type, Priorities).
- **4-Tier Scheme Classification**: Separates schemes into `ELIGIBLE`, `MAYBE_ELIGIBLE`, `NOT_ELIGIBLE`, and `INSUFFICIENT_INFO`.
- **Dynamic "Why Recommended?" Explanations**: Spoken and text explanations explaining exact reasons (e.g., land size, crop type, district notification).
- **Guided Document Upload Assistant**: Spoken step-by-step guidance, camera capture, file upload, size checks, and live status tracking (`PENDING`, `VERIFIED`, `REJECTED`).

---

## 2. Architecture & Component Structure

```mermaid
graph TD
    A[Farmer Opens Sarkar Setu] --> B{Screen State}
    B -->|First Arrival| C[Welcome View: 3-Language Selector & Voice Intro]
    C --> D[Conversational 6-Step Wizard]
    D -->|Step 1| E1[District Selection - 31 Karnataka Districts]
    D -->|Step 2| E2[Taluk & Village Selection]
    D -->|Step 3| E3[Visual Crop Cards with Icons & Colors]
    D -->|Step 4| E4[Landholding Acreage & Category]
    D -->|Step 5| E5[Irrigation & Farmer Category]
    D -->|Step 6| E6[Farmer Priorities & Subsidies Focus]
    D --> F[POST /sarkar/profile & Dynamic Scheme Matching]
    F --> G[Results View: 4-Tier Scheme Matching]
    G --> H[Why Recommended Card & Spoken Reason]
    G --> I[Guided Document Upload Drawer]
    I --> J[Camera / File Picker & POST /sarkar/upload-doc]
```

---

## 3. Screen Views & Flow Details

### View 1: Welcoming Voice-First Screen
- **Avatar & Bridge Badge**: Displays official "Gram-Setu Agricultural Bridge" badge with a friendly farmer companion.
- **Language Switcher**: 3 large pills (`ಕನ್ನಡ`, `हिंदी`, `English`) that immediately reconfigure the UI, avatar greeting, and synthesized voice.
- **Voice Playback**: Speaker button with live wave animation that speaks the welcome greeting:
  - *Kannada*: *"ನಮಸ್ಕಾರ ರೈತ ಬಾಂಧವರೇ! ಸರ್ಕಾರ ಸೇತುಗೆ ಸ್ವಾಗತ. ನಾನು ನಿಮಗೆ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಸರಳವಾಗಿ ವಿವರಿಸುತ್ತೇನೆ..."*
  - *Hindi*: *"नमस्ते किसान भाई! सरकार सेतु में आपका स्वागत है। मैं आपको सरकारी योजनाओं को आसानी से समझाऊंगा..."*
  - *English*: *"Hello farmer! Welcome to Sarkar Setu. I will help you understand government schemes step-by-step..."*
- **Action**: "Start Voice Guide" (`ಧ್ವನಿ ಮಾರ್ಗದರ್ಶಿ ಪ್ರಾರಂಭಿಸಿ` / `शुरू करें` / `Start Guide`) button leading directly into the 6-step conversational questionnaire.

### View 2: Conversational 6-Step Questionnaire
1. **Step 1 - District**: Farmer selects their district from 31 verified Karnataka districts. Each district is localized in Kannada and Hindi.
2. **Step 2 - Taluk & Village**: Dropdown filtered dynamically by the chosen district, plus an input for village name.
3. **Step 3 - Visual Primary Crop**: 12 large visual cards (Tomato, Onion, Potato, Sugarcane, Cotton, Rice, Maize, etc.) with illustrated icons, color coding, and regional crop names.
4. **Step 4 - Landholding**: Quick acreage chips (`< 1 Acre`, `1 - 2 Acres`, `2 - 5 Acres`, `> 5 Acres`) plus precise numeric acre counter.
5. **Step 5 - Irrigation & Category**: Clear cards for Rainfed (`ಮಳೆಯಾಶ್ರಿತ`), Borewell/Canal (`ನೀರಾವರಿ`), Small Farmer (`ಸಣ್ಣ ರೈತ`), Marginal Farmer (`ಅತಿ ಸಣ್ಣ ರೈತ`), and Large Farmer.
6. **Step 6 - Priorities**: Multi-select chips for Subsidies (`ಸಬ್ಸಿಡಿ`), Crop Insurance (`ಬೆಳೆ ವಿಮೆ`), Farm Equipment (`ಯಂತ್ರೋಪಕರಣ`), and Storage/Logistics (`ಶೇಖರಣೆ`).

### View 3: Scheme Results & 4-Tier Categorization
Schemes are categorized into:
- **`ELIGIBLE` (ಹಸಿರು - Green)**: Meets all acreage, crop, district, and category conditions.
- **`MAYBE_ELIGIBLE` (ಹಳದಿ - Amber)**: Meets core criteria, but requires secondary verification (e.g., student enrolment, woman head of household, special irrigation equipment).
- **`NOT_ELIGIBLE` (ಬೂದು - Grey)**: Fails explicit criteria (e.g., land exceeds 5 acres for smallholder schemes, or crop not notified).
- **`INSUFFICIENT_INFO` (ನೀಲಿ - Blue)**: Key inputs missing to make a confident determination.

### View 4: "Why are we recommending this scheme?"
Each scheme card expands to show:
- Official Department Name & Verified Last-Updated Date.
- Direct link to official government portal (`agricoop.gov.in`, `samrakshane.karnataka.gov.in`, etc.).
- Audio speaker button reading out the exact personalized reason in the selected language.

### View 5: Guided Document Upload Assistant
- Supported document types: **Aadhaar Card**, **Pahani / RTC (ಪಹಣಿ)**, **Bank Passbook**, and **Caste/Income Certificate**.
- Step-by-step voice prompt: *"ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪಹಣಿ (RTC) ಅಥವಾ ಆಧಾರ್ ಕಾರ್ಡ್ ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣುವಂತೆ ಫೋಟೋ ತೆಗೆದು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ."*
- Camera or Document picker integration (`expo-image-picker` / `expo-document-picker`).
- Direct upload to `/sarkar/upload-doc` with file validation (JPEG, PNG, PDF <= 10MB) and persistence in `farmer_scheme_documents`.

---

## 4. Verification & Testing Summary
- Verified end-to-end against local SQLite database `gramsetu.db`.
- Tested all 20 schemes across Karnataka districts (Dharwad, Belagavi, Haveri, Kolar, Mandya).
- Confirmed zero errors in TypeScript check (`tsc --noEmit`).
- Audio playback verified with `expo-speech` fallback for seamless multilingual speech synthesis.
