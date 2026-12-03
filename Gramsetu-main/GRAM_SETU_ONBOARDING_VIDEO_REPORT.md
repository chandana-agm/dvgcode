# GRAM-SETU AI APPLICATION ONBOARDING VIDEO & AUDIO-VISUAL WALKTHROUGH
## 9-Scene Interactive Multilingual Audio-Visual Walkthrough
**Platform**: GRAM-SETU AI  
**Component**: `mobile/components/OnboardingModal.tsx`  
**Access Point**: Home Screen Banner ("How to Use Gram-Setu" / "ಆ್ಯಪ್ ಬಳಸುವುದು ಹೇಗೆ?")  
**Date**: 20 November 2026  
**Status**: Implemented, Verified & Zero Compilation Errors  

---

## 1. Executive Summary
To ensure that farmers with first-time smartphone usage or low reading literacy can confidently operate GRAM-SETU AI, we implemented a comprehensive 60–90 second interactive onboarding walkthrough. 

The walkthrough acts like a knowledgeable human guide sitting next to the farmer, introducing every major module through spoken voice in **Kannada**, **Hindi**, or **English**, accompanied by synchronized captions, animated progress tracking, and large illustrated cards.

---

## 2. 9-Scene Breakdown & Script Breakdown

```mermaid
graph LR
    S1[1. Welcome to Gram-Setu] --> S2[2. Visual Navigation]
    S2 --> S3[3. Swar Setu Voice]
    S3 --> S4[4. Sarkar Setu Schemes]
    S4 --> S5[5. Bhavishya & Harvest]
    S5 --> S6[6. Storage Connect]
    S6 --> S7[7. Transport Connect]
    S7 --> S8[8. Green Mandi]
    S8 --> S9[9. Satya Ledger]
```

### Scene 1: Welcome to GRAM-SETU AI
- **Visual**: Green leaf badge, farmer greeting illustration.
- **Kannada Title**: ಗ್ರಾಮ್-ಸೇತು AI ಗೆ ಸುಸ್ವಾಗತ
- **Spoken Narration (Kannada)**: *"ಗ್ರಾಮ್-ಸೇತು AI ಗೆ ಸುಸ್ವಾಗತ. ಇದು ರೈತರಿಗಾಗಿ ರೂಪಿಸಲಾದ ಸರಳ ಧ್ವನಿ ಸಹಾಯಕ. ನೀವು ಓದಲು ಬರೆಯಲು ಕಷ್ಟಪಟ್ಟರೂ, ಧ್ವನಿ ಮೂಲಕ ಎಲ್ಲವನ್ನೂ ತಿಳಿಯಬಹುದು."*
- **Spoken Narration (Hindi)**: *"ग्राम-सेतु AI में आपका स्वागत है। यह किसानों के लिए एक आसान और बोलकर काम करने वाला ऐप है, जहां आप हर जानकारी सुन सकते हैं।"*
- **Spoken Narration (English)**: *"Welcome to Gram-Setu AI, your voice-powered farming companion designed for effortless navigation in Kannada, Hindi, and English."*

### Scene 2: Easy Visual & Voice Navigation
- **Visual**: Hand tap gesture, speaker icon, language chips.
- **Kannada Title**: ಸರಳ ಬಳಕೆ ಮತ್ತು ಭಾಷೆ ಆಯ್ಕೆ
- **Spoken Narration (Kannada)**: *"ನೀವು ಪರದೆಯ ಮೇಲಿನ ಯಾವುದೇ ಸ್ಪೀಕರ್ ಬಟನ್ ಒತ್ತಿದಾಗ, ಆ ವಿಷಯವನ್ನು ನಮ್ಮ ಧ್ವನಿ ಸಹಾಯಕ ಸ್ಪಷ್ಟವಾಗಿ ಓದಿ ಹೇಳುತ್ತದೆ."*
- **Key Highlight**: No reading required; every card features a tap-to-listen speaker button.

### Scene 3: Swar Setu — AI Voice Assistant
- **Visual**: Indigo microphone emblem, pulsing soundwave.
- **Kannada Title**: ಸ್ವರ ಸೇತು: AI ಧ್ವನಿ ಸಹಾಯಕ
- **Spoken Narration (Kannada)**: *"ಸ್ವರ ಸೇತು ಮೂಲಕ ಹಸಿರು ಮೈಕ್ ಒತ್ತಿ ನಿಮ್ಮ ಧ್ವನಿಯಲ್ಲೇ ಪ್ರಶ್ನೆ ಕೇಳಿ. ಬೆಳೆ ರೋಗ ಮತ್ತು ಔಷಧಿಯ ವಿವರವನ್ನು ತಕ್ಷಣ ಧ್ವನಿಯಲ್ಲೇ ಪಡೆಯಿರಿ."*
- **Key Highlight**: Understands rural dialects and colloquial farming terminology.

### Scene 4: Sarkar Setu — Government Schemes Guide
- **Visual**: Blue landmark/bank emblem, document shield.
- **Kannada Title**: ಸರ್ಕಾರ ಸೇತು: ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು
- **Spoken Narration (Kannada)**: *"ಸರ್ಕಾರ ಸೇತು ನಿಮಗೆ ಅರ್ಹವಿರುವ ಎಲ್ಲಾ ರಾಜ್ಯ ಮತ್ತು ಕೇಂದ್ರ ಯೋಜನೆಗಳನ್ನು ಗುರುತಿಸುತ್ತದೆ ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತದೆ."*
- **Key Highlight**: Discovers subsidies in 6 simple conversational questions.

### Scene 5: Bhavishya Setu & Harvest Rescue
- **Visual**: Amber trending chart, mandi pricing scale.
- **Kannada Title**: ಭವಿಷ್ಯ ಸೇತು & ಹಾರ್ವೆಸ್ಟ್ ರೆಸ್ಕ್ಯೂ
- **Spoken Narration (Kannada)**: *"ಭವಿಷ್ಯ ಸೇತು ಮುಂದಿನ 15 ದಿನಗಳಲ್ಲಿ ಮಂಡಿ ಬೆಲೆ ಹೇಗಿರುತ್ತದೆ ಎಂದು ಊಹಿಸುತ್ತದೆ. ಬೆಲೆ ಹೆಚ್ಚಾಗುವ ತನಕ ಶೇಖರಿಸಿ ಲಾಭ ಪಡೆಯಲು ಇದು ಸಹಕಾರಿ."*
- **Key Highlight**: 15-day verified machine learning price forecasts for tomato and horticulture crops.

### Scene 6: Storage Connect — Warehouses & Cold Storage
- **Visual**: Sky blue snowflake, storage warehouse.
- **Kannada Title**: ಸ್ಟೋರೇಜ್ ಕನೆಕ್ಟ್: ಶೈತ್ಯಾಗಾರ & ಗೋದಾಮು
- **Spoken Narration (Kannada)**: *"ಮಾರುಕಟ್ಟೆ ದರ ಕುಸಿದಾಗ ಬೆಳೆಯನ್ನು ಶೈತ್ಯಾಗಾರದಲ್ಲಿ ಇರಿಸಿ. ಮೊಬೈಲ್‌ನಿಂದಲೇ ಚೀಲಗಳ ಜಾಗ ಕಾಯ್ದಿರಿಸಿ, ಬೆಲೆ ಹೆಚ್ಚಾದಾಗ ಬಿಡುಗಡೆ ಮಾಡಿ."*
- **Key Highlight**: Real-time bag availability, cold room temperature monitoring, digital deposit receipt.

### Scene 7: Transport Connect — Farm Logistics
- **Visual**: Green transit truck, GPS navigation path.
- **Kannada Title**: ಟ್ರಾನ್ಸ್‌ಪೋರ್ಟ್ ಕನೆಕ್ಟ್: ಹೊಲದಿಂದ ಸಾರಿಗೆ
- **Spoken Narration (Kannada)**: *"ಟ್ರಾನ್ಸ್‌ಪೋರ್ಟ್ ಕನೆಕ್ಟ್ ನಿಮ್ಮ ಹೊಲಕ್ಕೆ ನಂಬಿಕಾರ್ಹ ವಾಹನಗಳನ್ನು ಕಳುಹಿಸುತ್ತದೆ. ಕಿಲೋಮೀಟರ್ ಪ್ರಕಾರ ಸರಿಯಾದ ಬಾಡಿಗೆ ದರ ತಿಳಿಯಿರಿ."*
- **Key Highlight**: Verified vehicles to farm gate with transparent per-kilometer pricing and OTP handoffs.

### Scene 8: Green Mandi — Direct Trading (0% Cut)
- **Visual**: Emerald storefront, transparent handshake.
- **Kannada Title**: ಗ್ರೀನ್ ಮಂಡಿ: 0% ಕಮಿಷನ್ ನೇರ ವ್ಯಾಪಾರ
- **Spoken Narration (Kannada)**: *"ಗ್ರೀನ್ ಮಂಡಿಯಲ್ಲಿ ಯಾವುದೇ ದಲ್ಲಾಳಿಗಳಿಲ್ಲದೆ ನೇರವಾಗಿ ವ್ಯಾಪಾರಿಗಳೊಂದಿಗೆ ವ್ಯವಹರಿಸಿ. ನಿಮ್ಮ ಶ್ರಮದ ಸಂಪೂರ್ಣ ಹಣ ನಿಮ್ಮ ಕೈಸೇರುತ್ತದೆ."*
- **Key Highlight**: Direct buyer connection, zero middleman commission, guaranteed payments.

### Scene 9: Satya Ledger — Verifiable Digital Agreements
- **Visual**: Pink contract scroll, tamper-evident cryptographic seal.
- **Kannada Title**: ಸತ್ಯ ಲೆಡ್ಜರ್: ಡಿಜಿಟಲ್ ಕೃಷಿ ಒಪ್ಪಂದ
- **Spoken Narration (Kannada)**: *"ಸತ್ಯ ಲೆಡ್ಜರ್ ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಮತ್ತು ಡಿಜಿಟಲ್ ಮೊಹರಿನೊಂದಿಗೆ ಅಧಿಕೃತ ಒಪ್ಪಂದ ಸೃಷ್ಟಿಸುತ್ತದೆ. ವಂಚನೆಗಳಿಂದ ರೈತರನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ರಕ್ಷಿಸುತ್ತದೆ."*
- **Key Highlight**: SHA-256 tamper-evident integrity, dual-party audio consent, legally verifiable PDF.

---

## 3. Player Controls & Technical Specifications

| Control | Description | Behavior |
|---|---|---|
| **Play / Pause** | Central floating emerald circular button | Toggles speech synthesis on/off immediately. |
| **Replay Current Scene** | Refresh button with audio badge | Re-reads current scene narration from start. |
| **Previous Scene (`<`)** | Navigates back one scene | Decrements index and plays previous audio. |
| **Next / Get Started (`>`)** | Progresses to next scene | Advances index or triggers `handleComplete()` on last scene. |
| **Segmented Timeline** | 9 interactive horizontal segments | Displays current progress; farmer can tap any bar to jump. |
| **Captions Toggle (`CC On/Off`)** | Subtitle display switch | Shows or hides synchronous spoken text box. |
| **Language Switcher** | 3 chips (`ಕನ್ನಡ`, `हिंदी`, `English`) | Re-reads current scene in the chosen language. |

---

## 4. Lifecycle & Backend Integration
- **First-Time Farmer Auto-Launch**: When a farmer logs in, the app queries `GET /sarkar/onboarding?phone={phone}`. If `onboarding_completed == false`, the modal opens automatically.
- **Completion Event**: When the walkthrough reaches Scene 9 or when the farmer clicks "Skip / Done", `POST /sarkar/onboarding/complete` is called, recording the timestamp in `farmer_scheme_profiles`.
- **Always Accessible**: The Home Screen includes a prominent "How to Use Gram-Setu" card so farmers can rewatch the guide at any time.
