import sqlite3
import os
import json
import datetime

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "gramsetu.db"))

def migrate():
    print(f"Connecting to {DB_PATH}...")
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    # 1. Farmer Scheme Profiles & Preferences
    cur.execute("""
    CREATE TABLE IF NOT EXISTS farmer_scheme_profiles (
        phone TEXT PRIMARY KEY,
        farmer_name TEXT,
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
        priorities TEXT DEFAULT '["Financial assistance", "Crop insurance"]',
        onboarding_completed INTEGER DEFAULT 0,
        voice_guidance_enabled INTEGER DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )
    """)

    # 2. Scheme Notifications in 3 Languages
    cur.execute("""
    CREATE TABLE IF NOT EXISTS scheme_notifications (
        id TEXT PRIMARY KEY,
        scheme_id TEXT NOT NULL,
        target_state TEXT DEFAULT 'Karnataka',
        target_districts TEXT DEFAULT 'ALL',
        target_crops TEXT DEFAULT 'ALL',
        max_landholding_acres REAL DEFAULT 9999.0,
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
        official_url TEXT NOT NULL,
        deadline TEXT,
        is_active INTEGER DEFAULT 1,
        published_at TEXT NOT NULL,
        last_verified_at TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """)

    # 3. Notification Read Status per Farmer
    cur.execute("""
    CREATE TABLE IF NOT EXISTS farmer_notification_reads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        notification_id TEXT NOT NULL,
        farmer_phone TEXT NOT NULL,
        is_read INTEGER DEFAULT 0,
        read_at TEXT,
        UNIQUE(notification_id, farmer_phone)
    )
    """)

    # 4. Farmer Scheme Documents Table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS farmer_scheme_documents (
        id TEXT PRIMARY KEY,
        farmer_phone TEXT NOT NULL,
        farmer_name TEXT,
        scheme_id TEXT,
        document_type TEXT NOT NULL,
        file_name TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_size_bytes INTEGER,
        file_extension TEXT,
        status TEXT DEFAULT 'UPLOADED',
        verification_remarks TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )
    """)

    # 5. Agreement Verifications for Satya Ledger
    cur.execute("""
    CREATE TABLE IF NOT EXISTS agreement_verifications (
        id TEXT PRIMARY KEY,
        contract_id TEXT NOT NULL UNIQUE,
        sha256_hash TEXT NOT NULL,
        status TEXT DEFAULT 'VERIFIED',
        platform_seal TEXT NOT NULL,
        farmer_phone TEXT NOT NULL,
        buyer_phone TEXT NOT NULL,
        total_amount REAL,
        commodity TEXT,
        verified_at TEXT NOT NULL
    )
    """)

    # Seed verified initial notifications if empty
    cur.execute("SELECT COUNT(*) FROM scheme_notifications")
    count = cur.fetchone()[0]
    if count == 0:
        now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        seed_notifs = [
            (
                "NOTIF-PMFBY-2026",
                "PMFBY",
                "Karnataka",
                "ALL",
                "Tomato,Onion,Potato,Maize,Cotton,Paddy",
                9999.0,
                "PM Fasal Bima Yojana: Kharif Crop Insurance Enrollment Open",
                "ಪಿಎಂ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ: ಮುಂಗಾರು ಬೆಳೆ ವಿಮೆ ನೋಂದಣಿ ಆರಂಭ",
                "पीएम फसल बीमा योजना: खरीफ फसल बीमा पंजीकरण शुरू",
                "Protect your harvest from untimely unseasonal rains, drought and pest attack. Nominal 2% premium.",
                "ಅಕಾಲಿಕ ಮಳೆ, ಬರ ಮತ್ತು ಕೀಟ ಬಾಧೆಯಿಂದ ಬೆಳೆ ನಷ್ಟ ಪರಿಹಾರ ಪಡೆಯಿರಿ. ಕೇವಲ ಶೇ 2 ರಷ್ಟು ಪ್ರೀಮಿಯಂ.",
                "असामयिक बारिश, सूखे और कीटों से अपनी फसल का बीमा कराएं। मात्र 2% की मामूली प्रीमियम दर।",
                "Farmer friend, the enrollment for PM Fasal Bima crop insurance is now open in your district. You can insure your crop with just 2% premium.",
                "ರೈತ ಮಿತ್ರರೇ, ನಿಮ್ಮ ಜಿಲ್ಲೆಯಲ್ಲಿ ಪಿಎಂ ಫಸಲ್ ಬಿಮಾ ಬೆಳೆ ವಿಮೆ ನೋಂದಣಿ ಆರಂಭವಾಗಿದೆ. ಕೇವಲ ಶೇ 2 ರಷ್ಟು ಕಂತು ಪಾವತಿಸಿ ನಿಮ್ಮ ಬೆಳೆಗೆ ಪರಿಹಾರ ರಕ್ಷಣೆ ಪಡೆಯಿರಿ.",
                "किसान भाई, आपके जिले में पीएम फसल बीमा योजना का पंजीकरण शुरू हो चुका है। केवल 2% प्रीमियम देकर अपनी फसल को सुरक्षित करें।",
                "Ministry of Agriculture & Farmers Welfare, GoI",
                "https://pmfby.gov.in",
                "2026-12-31",
                1,
                "2026-11-01",
                "2026-11-20",
                now_str
            ),
            (
                "NOTIF-PMKISAN-19",
                "PM_KISAN",
                "Karnataka",
                "ALL",
                "ALL",
                9999.0,
                "PM-KISAN 19th Installment Direct Benefit Transfer",
                "ಪಿಎಂ-ಕಿಸಾನ್ 19ನೇ ಕಂತಿನ ₹2,000 ನೇರ ಜಮೆ ಮಾಹಿತಿ",
                "पीएम-किसान 19वीं किस्त: ₹2,000 डीबीटी सूचना",
                "Upcoming ₹2,000 installment will be transferred directly to Aadhaar-seeded bank accounts. Complete e-KYC if pending.",
                "ಮುಂದಿನ ₹2,000 ಕಂತು ನೇರವಾಗಿ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮೆಯಾಗಲಿದೆ. ನಿಮ್ಮ ಇ-ಕೆವೈಸಿ ಪೂರ್ಣಗೊಳಿಸಿ.",
                "अगली ₹2,000 की किस्त सीधे आधार लिंक्ड बैंक खाते में भेजी जाएगी। अपना ई-केवाईसी अवश्य पूरा रखें।",
                "Namaste farmer. The upcoming PM-KISAN installment will be transferred soon. Make sure your bank account has Aadhaar seeding completed.",
                "ನಮಸ್ಕಾರ ರೈತ ಬಾಂಧವರೇ, ಪಿಎಂ-ಕಿಸಾನ್ ಯೋಜನೆಯ ಮುಂದಿನ ಕಂತಿನ ಹಣ ಶೀಘ್ರದಲ್ಲೇ ಜಮೆಯಾಗಲಿದೆ. ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಯ ಆಧಾರ್ ಲಿಂಕ್ ಪರಿಶೀಲಿಸಿಕೊಳ್ಳಿ.",
                "नमस्ते किसान भाई, पीएम-किसान की अगली किस्त जल्द ही बैंक खाते में आएगी। कृपया अपना आधार बैंक से लिंक रखें।",
                "Department of Agriculture & Farmers Welfare",
                "https://pmkisan.gov.in",
                "2026-11-30",
                1,
                "2026-11-10",
                "2026-11-20",
                now_str
            ),
            (
                "NOTIF-RAITHA-SIRI",
                "RAITHA_SIRI",
                "Karnataka",
                "Dharwad,Belagavi,Haveri,Gadag,Bagalkot,Vijayapura,Ballari,Mysuru",
                "ALL",
                5.0,
                "Raitha Siri: ₹5,000 Agricultural Input Subsidy for Small Farmers",
                "ರೈತ ಸಿರಿ ಯೋಜನೆ: ಸಣ್ಣ ರೈತರಿಗೆ ₹5,000 ಕೃಷಿ ಪರಿಕರ ಸಹಾಯಧನ",
                "रैथा सिरी योजना: छोटे किसानों को ₹5,000 इनपुट सब्सिडी",
                "Karnataka state government assistance for seeds, organic fertilizers and micronutrients for farmers with under 5 acres.",
                "5 ಎಕರೆಗಿಂತ ಕಡಿಮೆ ಭೂಮಿ ಹೊಂದಿರುವ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರಿಗೆ ಬೀಜ ಹಾಗೂ ಗೊಬ್ಬರಕ್ಕಾಗಿ ₹5,000 ನೆರವು.",
                "5 एकड़ से कम भूमि वाले छोटे किसानों को बीज और उर्वरक के लिए ₹5,000 की सरकारी सहायता।",
                "Good news for small farmers in Karnataka. Raitha Siri input assistance of 5000 rupees is available for cultivators with less than 5 acres of land.",
                "ಕರ್ನಾಟಕದ ಸಣ್ಣ ರೈತರಿಗೆ ಶುಭ ಸುದ್ದಿ. 5 ಎಕರೆಗಿಂತ ಕಡಿಮೆ ಜಮೀನು ಹೊಂದಿರುವ ರೈತರಿಗೆ ಬೀಜ-ಗೊಬ್ಬರಕ್ಕಾಗಿ ₹5,000 ಸಹಾಯಧನ ಲಭ್ಯವಿದೆ.",
                "कर्नाटक के छोटे किसानों के लिए खुशखबरी। 5 एकड़ से कम जमीन वाले किसानों को बीज-खाद के लिए ₹5,000 की सहायता उपलब्ध है।",
                "Department of Agriculture, Govt. of Karnataka",
                "https://raithamitra.karnataka.gov.in",
                "2026-12-15",
                1,
                "2026-11-15",
                "2026-11-20",
                now_str
            )
        ]

        cur.executemany("""
        INSERT INTO scheme_notifications (
            id, scheme_id, target_state, target_districts, target_crops, max_landholding_acres,
            title_en, title_kn, title_hi, desc_en, desc_kn, desc_hi,
            speech_en, speech_kn, speech_hi, department, official_url, deadline,
            is_active, published_at, last_verified_at, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, seed_notifs)
        print("Seeded 3-language scheme notifications.")

    conn.commit()
    conn.close()
    print("Migration completed successfully.")

if __name__ == "__main__":
    migrate()
