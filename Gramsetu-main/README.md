# Gram-Setu AI — Complete Build 🌿

> **Gram-Setu AI** · Karnataka Farmers' Intelligence Platform · HackWarts 2026

A free, offline-first AI platform for 126 million Indian farmers — built on a ₹0 stack.

---

## 🗂️ Project Structure

```
GramSetu/
├── backend/          # FastAPI Python server (5 AI features)
├── mobile/           # Expo React Native app (Android/iOS)
├── dashboard/        # Exhibition web dashboard (Leaflet.js)
├── ml/               # YOLOv8 training + Prophet scripts
└── data/             # Karnataka mandi price CSV
```

---

## 🚀 Quick Start

### 1. Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
python main.py
# → Running at http://localhost:8000
# → API docs at http://localhost:8000/docs
```

### 2. Mobile App (Expo)
```bash
cd mobile
npm install --legacy-peer-deps
npx expo start
# → Scan QR with Expo Go app on Android
# → Or press 'w' for web browser preview
```

### 3. Exhibition Dashboard
```
Open dashboard/index.html in Chrome — no server needed!
```

---

## 🌿 5 Features

| # | Feature | What it does | Endpoint |
|---|---|---|---|
| A | 🔬 **Drishti** | AI crop grading (YOLOv8) | `POST /drishti/grade` |
| B | 📈 **Bhavishya-Vani** | 15-day price prediction (Prophet) | `GET /bhavishya/predict/{crop}/{market}` |
| C | 🎙️ **Swar-Setu** | Kannada voice assistant | `POST /swar/transcribe` |
| D | 📋 **Satya-Ledger** | Tamper-proof voice contracts (MD5) | `POST /ledger/contract` |
| E | 🏛️ **Sarkar-Setu** | Govt schemes eligibility finder | `GET /sarkar/schemes` |
| F | 🏪 **Green-Mandi** | Direct farmer-to-retailer trade with login & contracts | `POST /greenmandi/login`, `GET /greenmandi/listings` |

---

## 📱 Mobile Screens

1. **Home Dashboard** — Namaskara greeting, live prices, quick actions
2. **Drishti Scanner** — Camera + AI grading + counts
3. **Bhavishya-Vani** — Price chart + best sell day
4. **Swar-Setu** — Hold-to-speak Kannada voice
5. **Satya-Ledger** — Voice contracts with VERIFIED badge
6. **Sarkar-Setu** — Filter schemes by profile
7. **Green-Mandi Portal** — 1-Tap GramSetu login, retailer login, produce listing, live bidding & direct trade contracts
8. **Market Prices** — Real-time mandi rates with Green Mandi direct gateway

---

## ⚙️ Tech Stack (All Free)

| Layer | Tool | Cost |
|---|---|---|
| Vision AI | YOLOv8 (Ultralytics) | Free |
| On-device | TensorFlow Lite | Free |
| Price AI | Meta Prophet | Free |
| Voice | Google STT / Whisper | Free tier |
| Backend | FastAPI + Uvicorn | Free |
| Mobile | Expo React Native | Free |
| Maps | Leaflet.js | Free |
| DB | SQLite | Built-in |
| Training | Google Colab | Free GPU |

---

## 🎪 Exhibition Demo

1. Open `dashboard/index.html` on laptop
2. Start backend: `python backend/main.py`
3. Open Expo Go on phone → scan QR
4. Place tomatoes under phone → tap SCAN
5. Show Bhavishya-Vani graph to judges

---
