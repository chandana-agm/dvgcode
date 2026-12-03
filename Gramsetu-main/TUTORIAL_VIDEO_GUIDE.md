# GramSetu AI — Mentor Tutorial Video Guide & Script 🎙️🌾

> **Project:** GramSetu AI (ಕರ್ನಾಟಕ ರೈತರ ಧ್ವನಿ ಸೇತು)  
> **Source Screen Recording:** `Screen Recording 2026-11-26 013330.mp4` (Duration: 5m 34s)  
> **Target Audience:** Hackathon Mentors, Evaluators, and Agritech Stakeholders  
> **Theme:** Multilingual AI Farmer Assistant, Transparent Supply Chains, and Tamper-Proof Agritech Agreements  

---

## 📌 Executive Summary for Mentors

**GramSetu AI** is an all-in-one agritech ecosystem engineered specifically for Indian farmers facing language, digital literacy, and market-access barriers. The application tackles four critical rural problems:
1. **Digital Illiteracy & Vernacular Barrier:** Over 70% of rural farmers struggle with text-heavy apps. GramSetu provides end-to-end multilingual voice guidance in **Kannada**, **Hindi**, and **English**.
2. **Lack of Scheme Awareness:** Farmers lose out on subsidies due to complex government portals. GramSetu's **Sarkar Setu** wizard matches eligibility in under 60 seconds with instant voice explanations.
3. **Post-Harvest Loss & Middlemen Exploitation:** 30% of perishable produce is lost without cold chain access. **Storage Connect** and **Transport Connect** enable direct booking of verified cold storage and freight transit.
4. **Price Fraud & Unenforceable Agreements:** Verbal agreements lead to buyer defaults. **Satya Ledger** creates tamper-proof voice contracts compliant with **Indian IT Act 2000 Section 65B** and issues verified **Digital Kisan Cards**.

---

## 🎬 Scene-by-Scene Tutorial Script & Timing Breakdown

### **Scene 1: Introduction & Multilingual Dashboard [00:00 – 00:25]**
- **Screen:** Home Dashboard (`localhost:8081`), Live Weather Card (`Manchakalkuppe, 21°C`), Language Toggle (`ಕನ್ನಡ | हिंदी | English`).
- **On-Screen Action:** Cursor highlights the 3-language selector, the personalized greeting, and the live weather widget.
- **Narrator Voiceover (English):**
  > *"Welcome to GramSetu AI — Karnataka's voice-first bridge empowering farmers with artificial intelligence. Right on the home screen, farmers can toggle between Kannada, Hindi, and English. The app immediately greets the farmer with real-time local weather forecasts, ensuring immediate utility even before starting any task."*
- **Kannada Voiceover (ಕನ್ನಡ):**
  > *"ಗ್ರಾಮಸೇತು AI ಗೆ ಸುಸ್ವಾಗತ. ರೈತರಿಗಾಗಿ ಕನ್ನಡ, ಹಿಂದಿ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಭಾಷೆಗಳಲ್ಲಿ ಸುಲಭ ಧ್ವನಿ ಸೌಲಭ್ಯ. ಇಂದಿನ ಹವಾಮಾನ ಮತ್ತು ಕೃಷಿ ಮಾಹಿತಿ ಬೆರಳ ತುದಿಯಲ್ಲಿ."*
- **Mentor Highlight:** *Zero-friction UI designed for rural users; instant localization changes all audio prompts, button labels, and advisories.*

---

### **Scene 2: Audio-Visual Walkthrough Guide [00:25 – 01:05]**
- **Screen:** "How to Use Gram-Setu? (1-Min Audio Guide)" interactive modal popup.
- **On-Screen Action:** User taps the walkthrough banner. A carousel modal appears with step-by-step illustrations and bilingual audio narration.
- **Narrator Voiceover (English):**
  > *"To ensure every farmer can use the app independently regardless of literacy, we built an interactive Audio-Visual Walkthrough. Farmers can tap to hear a clear audio explanation in their own language explaining each module step-by-step."*
- **Kannada Voiceover (ಕನ್ನಡ):**
  > *"ಆಡಿಯೋ-ವಿಶುಯಲ್ ಮಾರ್ಗದರ್ಶಿ ಮೂಲಕ ಅಕ್ಷರ ಜ್ಞಾನವಿಲ್ಲದ ರೈತರೂ ಸಹ ಆ್ಯಪ್ ಅನ್ನು ಸುಲಭವಾಗಿ ಬಳಸಲು ಧ್ವನಿ ವಿವರಣೆ ನೀಡಲಾಗುತ್ತದೆ."*
- **Mentor Highlight:** *Solves the adoption barrier for elder and illiterate farmers through multimodal accessibility.*

---

### **Scene 3: Swar Setu — Multilingual AI Voice Assistant [01:05 – 01:45]**
- **Screen:** Swar Setu (`/swar`) screen with glowing microphone and natural query interface.
- **On-Screen Action:** User taps the microphone, speaks: *"What is today's potato price in Dharwad?"*. Assistant recognizes speech, classifies intent, and shows smart routing card.
- **Narrator Voiceover (English):**
  > *"Next is Swar Setu, our AI-powered voice assistant. Farmers don't need to type — they simply speak their question in conversational Kannada or English. Our NLP pipeline transcribes the voice, determines the agricultural intent, and instantly routes them to the exact service with voice playback."*
- **Kannada Voiceover (ಕನ್ನಡ):**
  > *"ಸ್ವರ ಸೇತು: ರೈತರು ಯಾವುದೇ ಪ್ರಶ್ನೆಯನ್ನು ಧ್ವನಿ ಮೂಲಕ ಕೇಳಬಹುದು. ನಮ್ಮ AI ರೈತರ ಧ್ವನಿಯನ್ನು ಗುರುತಿಸಿ ಮಾರುಕಟ್ಟೆ ದರ ಮತ್ತು ಪರಿಹಾರಗಳನ್ನು ತಕ್ಷಣ ಒದಗಿಸುತ್ತದೆ."*
- **Mentor Highlight:** *FastAPI backend with speech-to-intent mapping; eliminates nested menu navigation.*

---

### **Scene 4: Sarkar Setu — Smart Scheme Wizard [01:45 – 02:35]**
- **Screen:** Sarkar Setu (`/schemes`) 6-step personalized questionnaire.
- **On-Screen Action:** Selecting Dharwad district, Small & Marginal Land (< 2 Ha), crops (Potato, Tomato), rainfed irrigation, and category. Instant match results display PM-Kisan Samman Nidhi, Raitha Siri, and Kisan Credit Card.
- **Narrator Voiceover (English):**
  > *"Sarkar Setu removes the bureaucracy from government subsidies. Through an intuitive 6-step wizard, the farmer selects their land holding, crops, and irrigation. Our rule engine filters hundreds of schemes to display 100% eligible matches like PM-Kisan Samman Nidhi and Raitha Siri, along with required documents and audio explanations."*
- **Kannada Voiceover (ಕನ್ನಡ):**
  > *"ಸರ್ಕಾರ ಸೇತು: ರೈತರ ಜಮೀನು ಮತ್ತು ಬೆಳೆಗಳಿಗೆ ತಕ್ಕಂತೆ ಅರ್ಹವಿರುವ ಎಲ್ಲಾ ಸರ್ಕಾರಿ ಸಬ್ಸಿಡಿ ಮತ್ತು ಯೋಜನೆಗಳನ್ನು ಕ್ಷಣಾರ್ಧದಲ್ಲಿ ಗುರುತಿಸುತ್ತದೆ."*
- **Mentor Highlight:** *Rules-based subsidy matching with pre-requisite document verification checklist (RTC/Pahani, Aadhaar, Bank Passbook).*

---

### **Scene 5: Storage Connect — Cold Chain & Warehouse Booking [02:35 – 02:50]**
- **Screen:** Storage Connect (`/storage`) listing Karnataka warehouses (KSWC Hubli, Byadgi Depot, Agro Vault).
- **On-Screen Action:** Filtering by district; reviewing available capacity in Metric Tonnes (MT), daily cold storage rent (₹/MT/day), and reserving space.
- **Narrator Voiceover (English):**
  > *"Post-harvest distress sales occur when farmers have nowhere to store perishable crops. Storage Connect provides real-time visibility into accredited cold storages and APMC warehouses across Karnataka, showing live capacity and daily rental rates so farmers can preserve their harvest until prices rise."*
- **Kannada Voiceover (ಕನ್ನಡ):**
  > *"ಸ್ಟೋರೇಜ್ ಕನೆಕ್ಟ್: ಬೆಳೆಗಳ ಹಾಳಾಗುವಿಕೆ ತಡೆಯಲು ಹತ್ತಿರದ ಶೀತಲ ಸಂಗ್ರಹಾಗಾರಗಳು (Cold Storage) ಮತ್ತು ಗೋದಾಮುಗಳಲ್ಲಿ ಜಾಗ ಕಾಯ್ದಿರಿಸುವ ಸೌಲಭ್ಯ."*
- **Mentor Highlight:** *Direct APMC and private cold chain capacity discovery; reduces distress selling.*

---

### **Scene 6: Transport Connect — Verified Farm Logistics [02:50 – 03:05]**
- **Screen:** Transport Connect (`/transport`) fleet listing (Tata Ace 1.5T, Reefer Cold Van 4T, Pickup 407).
- **On-Screen Action:** Toggling between Farmer View and Fleet Console, reviewing verified driver credentials, base fares, and per-km pricing.
- **Narrator Voiceover (English):**
  > *"To transport produce to cold storage or mandi, Transport Connect aggregates verified rural goods vehicles — from 1.5-ton Tata Aces to refrigerated reefer vans. Farmers get transparent per-kilometer pricing and direct verified driver contacts, with village pooling to split transit costs."*
- **Kannada Voiceover (ಕನ್ನಡ):**
  > *"ಟ್ರಾನ್ಸ್ಪೋರ್ಟ್ ಕನೆಕ್ಟ್: ಗ್ರಾಮ ಮಟ್ಟದ ರೈತ ವಾಹನ ಸಾರಿಗೆ ಮತ್ತು ಸರಕು ವಾಹನಗಳನ್ನು ನೇರವಾಗಿ ಬುಕ್ ಮಾಡುವ ಪಾರದರ್ಶಕ ವ್ಯವಸ್ಥೆ."*
- **Mentor Highlight:** *Village pooling algorithm allows smallholder farmers to share freight costs.*

---

### **Scene 7: Market Prices & Mandi Rates [03:05 – 03:15]**
- **Screen:** Market Prices (`/prices`) showing live Dharwad Mandi rates for Tomato, Onion, Potato, Brinjal, and Carrot.
- **On-Screen Action:** Viewing percentage price trends (+2.7% Onion, -0.8% Potato) and timestamped APMC market rates.
- **Narrator Voiceover (English):**
  > *"Market Prices provides direct, transparent APMC mandi price feeds. Farmers can verify daily prevailing wholesale rates for vegetables, grains, and pulses before negotiating with any buyer."*
- **Kannada Voiceover (ಕನ್ನಡ):**
  > *"ನೇರ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು: ಎಪಿಎಂಸಿ ದರಗಳ ನೈಜ ಮಾಹಿತಿ ಮತ್ತು ಬೆಲೆ ಏರಿಳಿತದ ವರದಿ."*
- **Mentor Highlight:** *Prevents price exploitation by commission agents by putting live wholesale benchmarks directly in the farmer's hand.*

---

### **Scene 8: Kisan Card & Tamper-Proof Digital Identity [03:15 – 03:34]**
- **Screen:** Kisan Card (`/kisan`) displaying Ramesh Hegde's verified digital profile with dynamic QR code and download options.
- **On-Screen Action:** User shows the live QR code, government verification badge, and taps "View Verification Certificate".
- **Narrator Voiceover (English):**
  > *"Finally, every farmer receives a secure GramSetu Kisan Card. Featuring a tamper-proof QR code verified by the Government of Karnataka simulator, this digital ID aggregates the farmer's credentials, landholding, and agreements. Any buyer or official can scan the QR code to verify their identity and legal contract history instantly."*
- **Kannada Voiceover (ಕನ್ನಡ):**
  > *"ಕಿಸಾನ್ ಕಾರ್ಡ್: ಕ್ಯೂಆರ್ ಕೋಡ್ ಒಳಗೊಂಡ ಸುರಕ್ಷಿತ ಡಿಜಿಟಲ್ ರೈತ ಗುರುತಿನ ಚೀಟಿ, ಸರ್ಕಾರದ ಮಾನ್ಯತೆ ಮತ್ತು ವ್ಯಾಪಾರ ಒಪ್ಪಂದಗಳ ದೃಢೀಕರಣ."*
- **Mentor Highlight:** *Section 65B compliant digital audit trail; instant verification without paperwork.*

---

## 🏆 Key Mentor Evaluation Criteria & Answers

| Criterion | What Judges Look For | GramSetu AI Demonstration |
|---|---|---|
| **Innovation & AI Integration** | Genuine AI utility vs simple CRUD app | Swar Setu natural language intent parsing, multilingual TTS, and predictive mandi advisories. |
| **Accessibility & Inclusion** | Usability for non-tech-savvy rural users | Complete 3-language voice assistance (Kannada, Hindi, English) with voice playback on every card. |
| **Market Relevance & Viability** | Real-world problem solving in agriculture | End-to-end integration: Subsidies → Price Intel → Cold Storage → Verified Transit → Anti-Fraud Trade. |
| **Legal & Regulatory Compliance** | Trust and fraud prevention | Satya Ledger audio agreements hashed with SHA-256 adhering to Indian IT Act 2000 Section 65B. |
| **Technical Architecture** | Fast, responsive, and robust stack | React Native Expo web frontend + FastAPI Python asynchronous backend + offline storage resilience. |

---

## 💡 Quick Presentation Tips for the Mentor Meeting
1. **Open with the Problem Statement (30 seconds):** Mention how smallholder farmers lose up to 35% of their profits to middlemen, lack of storage, and verbal contract reneging.
2. **Play the Video / Interactive Player:** Guide the mentor through the 8 interconnected modules.
3. **Showcase the Live Verification:** Scan the QR code on the Kisan Card using a phone to demonstrate live certificate verification.
4. **Emphasize Vernacular Voice:** Highlight that Kannada voice synthesis allows uneducated farmers to operate the entire platform without typing.
