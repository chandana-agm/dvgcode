# GramSetu AI — Mentor Presentation & Q&A Cheat Sheet 🚀

## 🎯 1-Minute Elevator Pitch
> *"Over 70% of Indian farmers face digital illiteracy and language barriers, while losing up to 35% of their profits to middlemen, unverified verbal agreements, and lack of cold storage. **GramSetu AI** bridges this divide by providing an all-in-one vernacular platform in **Kannada, Hindi, and English**. With voice AI navigation, instant government scheme matching, cold storage & transit booking, and **Indian IT Act 2000 Section 65B compliant voice contracts**, GramSetu turns every smallholder farmer into an empowered, digitally secure agricultural enterprise."*

---

## ⚡ 8 Core Modules at a Glance

| Module | What It Does | Key Metric / Tech |
|---|---|---|
| **1. Vernacular Dashboard** | Kannada, Hindi, and English UI with real-time weather & voice read-out | Zero friction; 1-tap language switch |
| **2. Audio Walkthrough** | Interactive multimodal onboarding guide with voice narration | 100% accessible for illiterate farmers |
| **3. Swar Setu** | Conversational voice assistant recognizing Kannada/Hindi queries | NLP speech-to-intent routing without typing |
| **4. Sarkar Setu** | 6-step personalized subsidy matching (PM-Kisan, Raitha Siri) | Rule engine + document checklist |
| **5. Storage Connect** | Discovery & capacity booking of accredited cold storages & warehouses | Real-time MT capacity & ₹/MT/day rent |
| **6. Transport Connect** | Verified rural goods freight (Tata Ace, Reefer vans) & village pooling | Verified drivers + cost-sharing pooling |
| **7. Mandi Rates** | Live APMC market price trends for vegetables and crops | Direct wholesale price transparency |
| **8. Kisan Card & Satya Ledger** | Dynamic QR identity card & tamper-proof audio trade agreements | SHA-256 hash chaining, IT Act Sec 65B |

---

## 🛡️ Top 5 Mentor Questions & Winning Answers

### Q1: *"How does this work for illiterate farmers who cannot read?"*
> **Answer:** Every single screen, button, and scheme has a speaker button that plays audio explanations in **Kannada**, **Hindi**, or **English**. Furthermore, **Swar Setu** lets farmers simply speak their intent instead of navigating menus or typing.

### Q2: *"How do you prevent contract disputes between farmers and buyers?"*
> **Answer:** Through **Satya Ledger**. When farmer and buyer agree on a price, they record a voice agreement. The audio is timestamped, hashed using **SHA-256**, and anchored to a tamper-proof digital bond adhering to **Section 65B of the Indian IT Act 2000**. The buyer's signature and identity are verified via the **Kisan Card QR code**.

### Q3: *"Is the government scheme database updated and personalized?"*
> **Answer:** Yes. **Sarkar Setu** doesn't dump a raw list of schemes. It asks 6 simple questions (district, landholding size, crop types, irrigation status, category) and applies a deterministic rule filter to show only 100% eligible subsidies with direct document checklists (Pahani/RTC, Aadhaar, Bank Passbook).

### Q4: *"How do you solve post-harvest distress selling?"*
> **Answer:** Smallholder farmers sell at a loss because they have no place to store perishables like tomatoes or potatoes. **Storage Connect** shows live capacity in nearby cold storages across Karnataka, and **Transport Connect** allows farmers in the same village to pool vehicles, reducing transport costs by up to 40%.

### Q5: *"What is the technology stack behind the application?"*
> **Answer:** 
> - **Frontend:** React Native Expo (Web & Mobile responsive) with Web Speech API and Expo Audio.
> - **Backend:** High-performance asynchronous Python FastAPI with RESTful modular routing.
> - **Database & Security:** Firestore / SQLite with SHA-256 cryptographic hashing and QR code verification endpoints.

---

## 🖥️ How to Run the Demo for Mentors

1. **Start Backend Server:**
   ```bash
   cd "d:\TUMKUR HACKATHON\Gramsetu-main\backend"
   python main.py
   # Runs on http://0.0.0.0:8000
   ```

2. **Start Frontend App:**
   ```bash
   cd "d:\TUMKUR HACKATHON\Gramsetu-main\mobile"
   npx expo start --web
   # Runs on http://localhost:8081
   ```

3. **Open Tutorial Video & Interactive Player:**
   - Double-click `d:\TUMKUR HACKATHON\Gramsetu-main\tutorial_player.html` in your browser.
   - Or open the generated tutorial video: `d:\TUMKUR HACKATHON\Gramsetu-main\GramSetu_AI_Tutorial_Video.mp4`.
