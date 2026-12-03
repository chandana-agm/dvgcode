import aiosqlite
import os
import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "gramsetu.db")

async def get_db():
    db = await aiosqlite.connect(DB_PATH, timeout=30.0)
    db.row_factory = aiosqlite.Row
    await db.execute("PRAGMA journal_mode = WAL")
    await db.execute("PRAGMA busy_timeout = 30000")
    return db

SCHEMA_SCRIPT = """
CREATE TABLE IF NOT EXISTS contracts (
    id TEXT PRIMARY KEY,
    farmer TEXT NOT NULL,
    farmer_phone TEXT,
    buyer TEXT NOT NULL,
    buyer_phone TEXT,
    commodity TEXT NOT NULL,
    agreed_price REAL NOT NULL,
    audio_hash TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    status TEXT DEFAULT 'VERIFIED',
    notes TEXT,
    buyer_id TEXT,
    customer_verified INTEGER DEFAULT 0,
    customer_auth_method TEXT,
    customer_signature TEXT,
    customer_org TEXT,
    anti_fraud_status TEXT DEFAULT 'RECORDED',
    sha256_hash TEXT,
    audio_sha256 TEXT,
    biometric_verified INTEGER DEFAULT 0,
    total_amount REAL DEFAULT 0,
    delivery_date TEXT,
    delivery_location TEXT,
    quality_grade TEXT
);

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    phone TEXT UNIQUE,
    email TEXT,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'farmer',
    password_hash TEXT,
    pin TEXT DEFAULT '1234',
    language TEXT DEFAULT 'kn',
    is_verified INTEGER DEFAULT 1,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS farmer_profiles (
    user_id TEXT PRIMARY KEY,
    land_acres REAL DEFAULT 2.0,
    state TEXT DEFAULT 'Karnataka',
    district TEXT DEFAULT 'Dharwad',
    taluk TEXT DEFAULT 'Hubli',
    village TEXT DEFAULT 'Varur',
    primary_crops TEXT DEFAULT 'Tomato, Onion, Potato',
    irrigation_type TEXT DEFAULT 'Borewell / Drip',
    kyc_status TEXT DEFAULT 'VERIFIED',
    updated_at TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS buyer_profiles (
    user_id TEXT PRIMARY KEY,
    business_name TEXT NOT NULL,
    trade_license TEXT,
    mandi TEXT DEFAULT 'Hubli APMC Yard',
    kyc_status TEXT DEFAULT 'VERIFIED',
    rating REAL DEFAULT 4.9,
    total_purchases INTEGER DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS vegetable_types (
    id TEXT PRIMARY KEY,
    name_en TEXT NOT NULL,
    name_kn TEXT NOT NULL,
    category TEXT DEFAULT 'Vegetables',
    shelf_life_days INTEGER DEFAULT 7,
    min_temp_c REAL DEFAULT 10.0,
    max_temp_c REAL DEFAULT 15.0,
    optimal_humidity_pct REAL DEFAULT 90.0,
    icon TEXT DEFAULT '🥦'
);

CREATE TABLE IF NOT EXISTS crop_scans (
    id TEXT PRIMARY KEY,
    farmer_id TEXT,
    farmer_phone TEXT,
    vegetable TEXT NOT NULL,
    grade TEXT NOT NULL,
    confidence REAL NOT NULL,
    freshness_pct INTEGER NOT NULL,
    detected_defects TEXT,
    recommendation TEXT,
    storage_tip TEXT,
    selling_urgency TEXT,
    image_url TEXT,
    timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS crop_feedback (
    id TEXT PRIMARY KEY,
    scan_id TEXT NOT NULL,
    farmer_phone TEXT,
    reported_vegetable TEXT,
    reported_grade TEXT,
    notes TEXT,
    verified_by_expert INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS farmer_documents (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    doc_type TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    stored_filename TEXT NOT NULL,
    file_path TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    ocr_data TEXT,
    status TEXT DEFAULT 'VERIFIED',
    uploaded_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agreement_audio (
    id TEXT PRIMARY KEY,
    contract_id TEXT NOT NULL,
    audio_path TEXT NOT NULL,
    sha256_hash TEXT NOT NULL,
    duration_sec REAL DEFAULT 0,
    created_by TEXT NOT NULL,
    retention_policy TEXT DEFAULT '7_DAYS_POST_SALE',
    is_deleted INTEGER DEFAULT 0,
    deletion_requested_by TEXT,
    farmer_consent INTEGER DEFAULT 0,
    buyer_consent INTEGER DEFAULT 0,
    deletion_timestamp TEXT,
    FOREIGN KEY(contract_id) REFERENCES contracts(id)
);

CREATE TABLE IF NOT EXISTS agreement_audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contract_id TEXT NOT NULL,
    action TEXT NOT NULL,
    actor_id TEXT,
    details TEXT,
    timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS marketplace_listings (
    id TEXT PRIMARY KEY,
    farmer_id TEXT,
    farmer_name TEXT NOT NULL,
    farmer_phone TEXT NOT NULL,
    vegetable TEXT NOT NULL,
    category TEXT DEFAULT 'Vegetables',
    quantity REAL NOT NULL,
    unit TEXT DEFAULT 'kg',
    price_per_unit REAL NOT NULL,
    grade TEXT DEFAULT 'Grade A',
    harvest_date TEXT,
    pickup_location TEXT NOT NULL,
    delivery_available INTEGER DEFAULT 1,
    image_url TEXT,
    status TEXT DEFAULT 'ACTIVE',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS marketplace_orders (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_address TEXT NOT NULL,
    vegetable TEXT NOT NULL,
    quantity REAL NOT NULL,
    crop_price_total REAL NOT NULL,
    transport_fee REAL DEFAULT 0,
    storage_fee REAL DEFAULT 0,
    platform_fee REAL DEFAULT 0,
    total_amount REAL NOT NULL,
    farmer_net_amount REAL NOT NULL,
    delivery_type TEXT DEFAULT 'DELIVERY',
    order_status TEXT DEFAULT 'PENDING',
    payment_status TEXT DEFAULT 'PENDING',
    delivery_otp TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY(listing_id) REFERENCES marketplace_listings(id)
);

CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    order_id TEXT,
    contract_id TEXT,
    payer_phone TEXT NOT NULL,
    payee_phone TEXT NOT NULL,
    amount REAL NOT NULL,
    method TEXT DEFAULT 'UPI / Direct Mandi Transfer',
    gateway_ref TEXT,
    status TEXT DEFAULT 'COMPLETED',
    timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS storage_facilities (
    id TEXT PRIMARY KEY,
    provider_name TEXT NOT NULL,
    facility_name TEXT NOT NULL,
    facility_type TEXT NOT NULL,
    district TEXT NOT NULL,
    taluk TEXT NOT NULL,
    address TEXT NOT NULL,
    supported_crops TEXT NOT NULL,
    total_capacity_mt REAL NOT NULL,
    available_capacity_mt REAL NOT NULL,
    price_per_ton_day REAL NOT NULL,
    temperature_range TEXT DEFAULT '2°C to 10°C',
    humidity_range TEXT DEFAULT '85% - 95%',
    contact_person TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    is_verified INTEGER DEFAULT 1,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS storage_bookings (
    id TEXT PRIMARY KEY,
    facility_id TEXT NOT NULL,
    farmer_name TEXT NOT NULL,
    farmer_phone TEXT NOT NULL,
    crop TEXT NOT NULL,
    quantity_mt REAL NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    total_days INTEGER NOT NULL,
    rate_per_day REAL NOT NULL,
    total_estimated_cost REAL NOT NULL,
    status TEXT DEFAULT 'CONFIRMED',
    reminder_alert TEXT DEFAULT 'Active',
    created_at TEXT NOT NULL,
    FOREIGN KEY(facility_id) REFERENCES storage_facilities(id)
);

CREATE TABLE IF NOT EXISTS transport_vehicles (
    id TEXT PRIMARY KEY,
    provider_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    vehicle_type TEXT NOT NULL,
    vehicle_number TEXT NOT NULL,
    carrying_capacity_tons REAL NOT NULL,
    service_districts TEXT NOT NULL,
    base_fare REAL NOT NULL,
    per_km_rate REAL NOT NULL,
    loading_charge REAL NOT NULL,
    rating REAL DEFAULT 4.9,
    is_available INTEGER DEFAULT 1,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS transport_bookings (
    id TEXT PRIMARY KEY,
    vehicle_id TEXT NOT NULL,
    farmer_name TEXT NOT NULL,
    farmer_phone TEXT NOT NULL,
    crop TEXT NOT NULL,
    weight_tons REAL NOT NULL,
    pickup_location TEXT NOT NULL,
    delivery_location TEXT NOT NULL,
    estimated_distance_km REAL NOT NULL,
    pickup_date TEXT NOT NULL,
    vehicle_charge REAL NOT NULL,
    distance_charge REAL NOT NULL,
    loading_charge REAL NOT NULL,
    total_fare REAL NOT NULL,
    pickup_otp TEXT NOT NULL,
    delivery_otp TEXT NOT NULL,
    status TEXT DEFAULT 'CONFIRMED',
    created_at TEXT NOT NULL,
    FOREIGN KEY(vehicle_id) REFERENCES transport_vehicles(id)
);

CREATE TABLE IF NOT EXISTS sync_queue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    operation_id TEXT UNIQUE,
    user_id TEXT,
    endpoint TEXT NOT NULL,
    payload TEXT NOT NULL,
    created_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0,
    retry_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipient_phone TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'INFO',
    is_read INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    action TEXT NOT NULL,
    details TEXT,
    ip_address TEXT,
    timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ledger_customers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    pin TEXT NOT NULL,
    business_name TEXT,
    mandi TEXT NOT NULL,
    trade_license TEXT,
    kyc_status TEXT DEFAULT 'VERIFIED',
    rating REAL DEFAULT 4.9,
    total_contracts INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS green_mandi_users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL,
    mandi TEXT NOT NULL,
    business_name TEXT,
    rating REAL DEFAULT 4.9,
    deals_completed INTEGER DEFAULT 12,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS green_mandi_listings (
    id TEXT PRIMARY KEY,
    farmer_name TEXT NOT NULL,
    farmer_phone TEXT NOT NULL,
    crop TEXT NOT NULL,
    category TEXT NOT NULL,
    quantity REAL NOT NULL,
    unit TEXT DEFAULT 'kg',
    price_per_unit REAL NOT NULL,
    grade TEXT DEFAULT 'Grade A',
    mandi TEXT NOT NULL,
    status TEXT DEFAULT 'ACTIVE',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agricultural_knowledge_base (
    id TEXT PRIMARY KEY,
    topic TEXT NOT NULL,
    keywords_kn TEXT NOT NULL,
    keywords_hi TEXT NOT NULL,
    keywords_en TEXT NOT NULL,
    intent TEXT NOT NULL,
    crop TEXT,
    answer_kn TEXT NOT NULL,
    answer_hi TEXT NOT NULL,
    answer_en TEXT NOT NULL,
    source_table TEXT,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS biometric_auth_challenges (
    challenge_id TEXT PRIMARY KEY,
    user_phone TEXT NOT NULL,
    nonce TEXT NOT NULL,
    auth_type TEXT DEFAULT 'FINGERPRINT',
    status TEXT DEFAULT 'PENDING',
    server_token TEXT,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS green_mandi_bids (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL,
    buyer_name TEXT NOT NULL,
    buyer_phone TEXT NOT NULL,
    buyer_org TEXT,
    offered_price REAL NOT NULL,
    requested_quantity REAL NOT NULL,
    status TEXT DEFAULT 'PENDING',
    created_at TEXT NOT NULL
);

-- ================= Harvest Rescue AI Tables =================

CREATE TABLE IF NOT EXISTS harvest_lots (
    id TEXT PRIMARY KEY,
    farmer_id TEXT NOT NULL,
    farmer_name TEXT NOT NULL,
    farmer_phone TEXT NOT NULL,
    crop TEXT NOT NULL,
    variety TEXT,
    quantity REAL NOT NULL,
    unit TEXT DEFAULT 'kg',
    weight_kg REAL NOT NULL,
    harvest_date TEXT NOT NULL,
    village TEXT NOT NULL,
    location TEXT NOT NULL,
    visible_condition TEXT NOT NULL,
    expected_price_per_unit REAL NOT NULL,
    available_selling_date TEXT,
    storage_required INTEGER DEFAULT 0,
    status TEXT DEFAULT 'REGISTERED',
    pool_id TEXT,
    storage_booking_id TEXT,
    transport_booking_id TEXT,
    buyer_offer_id TEXT,
    qr_code_payload TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS harvest_pools (
    id TEXT PRIMARY KEY,
    creator_phone TEXT NOT NULL,
    creator_name TEXT NOT NULL,
    village TEXT NOT NULL,
    destination_mandi TEXT NOT NULL,
    vehicle_type TEXT NOT NULL,
    max_capacity_kg REAL NOT NULL,
    current_weight_kg REAL DEFAULT 0.0,
    base_fare REAL NOT NULL,
    per_km_rate REAL NOT NULL,
    estimated_distance_km REAL NOT NULL,
    total_fare REAL NOT NULL,
    scheduled_date TEXT NOT NULL,
    delivery_window TEXT DEFAULT 'Morning (06:00 - 11:00)',
    status TEXT DEFAULT 'OPEN',
    transport_booking_id TEXT,
    pickup_otp TEXT,
    delivery_otp TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS harvest_pool_members (
    id TEXT PRIMARY KEY,
    pool_id TEXT NOT NULL,
    lot_id TEXT NOT NULL,
    farmer_phone TEXT NOT NULL,
    farmer_name TEXT NOT NULL,
    crop TEXT NOT NULL,
    weight_kg REAL NOT NULL,
    fare_share REAL NOT NULL,
    status TEXT DEFAULT 'CONFIRMED',
    joined_at TEXT NOT NULL,
    FOREIGN KEY(pool_id) REFERENCES harvest_pools(id),
    FOREIGN KEY(lot_id) REFERENCES harvest_lots(id)
);

CREATE TABLE IF NOT EXISTS harvest_buyer_offers (
    id TEXT PRIMARY KEY,
    lot_id TEXT NOT NULL,
    buyer_id TEXT,
    buyer_name TEXT NOT NULL,
    buyer_phone TEXT NOT NULL,
    buyer_org TEXT,
    crop TEXT NOT NULL,
    quantity REAL NOT NULL,
    offered_price_per_unit REAL NOT NULL,
    total_offer_amount REAL NOT NULL,
    delivery_location TEXT NOT NULL,
    payment_terms TEXT DEFAULT 'Direct Mandi Transfer / Escrow',
    valid_until TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING',
    counter_price REAL,
    created_at TEXT NOT NULL,
    FOREIGN KEY(lot_id) REFERENCES harvest_lots(id)
);

CREATE TABLE IF NOT EXISTS lot_custody_logs (
    id TEXT PRIMARY KEY,
    lot_id TEXT NOT NULL,
    action TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    details TEXT NOT NULL,
    location TEXT,
    timestamp TEXT NOT NULL,
    FOREIGN KEY(lot_id) REFERENCES harvest_lots(id)
);
"""

async def init_db():
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        await db.executescript(SCHEMA_SCRIPT)
        
        # Check and seed Vegetable Standards
        async with db.execute("SELECT COUNT(*) FROM vegetable_types") as cursor:
            row = await cursor.fetchone()
            count = row[0] if row else 0

        if count == 0:
            veggies = [
                ("veg_1", "Tomato", "ಟೊಮ್ಯಾಟೊ (Tomato)", "Vegetables", 7, 10.0, 13.0, 90.0, "🍅"),
                ("veg_2", "Potato", "ಆಲೂಗಡ್ಡೆ (Potato)", "Vegetables", 30, 4.0, 7.0, 90.0, "🥔"),
                ("veg_3", "Brinjal", "ಬದನೆಕಾಯಿ (Brinjal)", "Vegetables", 6, 8.0, 12.0, 90.0, "🍆"),
                ("veg_4", "Onion", "ಈರುಳ್ಳಿ (Onion)", "Vegetables", 60, 0.0, 5.0, 65.0, "🧅"),
                ("veg_5", "Chilli", "ಹಸಿಮೆಣಸಿನಕಾಯಿ (Chilli)", "Vegetables", 14, 7.0, 10.0, 90.0, "🌶️"),
                ("veg_6", "Capsicum", "ದಪ್ಪಮೆಣಸಿನಕಾಯಿ (Capsicum)", "Vegetables", 10, 7.0, 10.0, 95.0, "🫑"),
                ("veg_7", "Cabbage", "ಎಲೆಕೋಸು (Cabbage)", "Vegetables", 21, 0.0, 2.0, 95.0, "🥬"),
                ("veg_8", "Cauliflower", "ಹೂಕೋಸು (Cauliflower)", "Vegetables", 14, 0.0, 2.0, 95.0, "🥦"),
                ("veg_9", "Carrot", "ಕ್ಯಾರೆಟ್ (Carrot)", "Vegetables", 28, 0.0, 2.0, 95.0, "🥕"),
                ("veg_10", "Cucumber", "ಸೌತೆಕಾಯಿ (Cucumber)", "Cucumber", 10, 10.0, 13.0, 95.0, "🥒"),
            ]
            await db.executemany("""
                INSERT OR IGNORE INTO vegetable_types
                (id, name_en, name_kn, category, shelf_life_days, min_temp_c, max_temp_c, optimal_humidity_pct, icon)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, veggies)

        # Check and seed Storage Facilities
        async with db.execute("SELECT COUNT(*) FROM storage_facilities") as cursor:
            row = await cursor.fetchone()
            count = row[0] if row else 0

        now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        if count == 0:
            facilities = [
                ("ST-DWR-01", "Karnataka State Warehousing Corp", "KSWC Hubli Cold Storage", "Cold Storage", "Dharwad", "Hubli", "APMC Yard Amargol, Hubli", "Tomato, Potato, Chilli, Fruits", 1500.0, 480.0, 12.5, "2°C to 8°C", "85% - 90%", "Basavaraj Shidnal", "9448122334", 1, now_str),
                ("ST-DWR-02", "Varur Agro Farmers Producer Co", "Varur Mahadev Cold Chain", "Cold Storage", "Dharwad", "Hubli", "NH-4 Varur, Near Jain Temple", "Tomato, Brinjal, Capsicum, Cucumber", 800.0, 310.0, 14.0, "4°C to 10°C", "90% - 95%", "Mallikarjun Patil", "9845011223", 1, now_str),
                ("ST-BEL-01", "Belagavi District Co-op Society", "Suvarna Cold Hub Belagavi", "Controlled Atmosphere", "Belagavi", "Belagavi", "Industrial Estate, Kakati, Belagavi", "Potato, Cabbage, Cauliflower, Onion", 2000.0, 750.0, 15.0, "1°C to 6°C", "90% - 95%", "Anand Kulkarni", "9741255667", 1, now_str),
                ("ST-HAV-01", "Haveri Chilli & Agro Storage", "Byadgi Spices & Produce Depot", "Dry Warehouse", "Haveri", "Byadgi", "APMC Road, Byadgi", "Chilli, Onion, Grains, Garlic", 3000.0, 1100.0, 8.5, "18°C to 24°C", "60% - 70%", "Shivappa G", "9123499887", 1, now_str),
                ("ST-BLR-01", "Bengaluru Agri Logistics Hub", "Yeshwanthpur Agro Vault", "Cold Storage", "Bengaluru", "North", "APMC Market Yard, Yeshwanthpur", "Tomato, Carrot, Capsicum, Exotic Veggies", 2500.0, 620.0, 18.0, "2°C to 6°C", "92% - 96%", "Ramesh Kumar", "9880144332", 1, now_str),
            ]
            await db.executemany("""
                INSERT OR IGNORE INTO storage_facilities
                (id, provider_name, facility_name, facility_type, district, taluk, address, supported_crops, total_capacity_mt, available_capacity_mt, price_per_ton_day, temperature_range, humidity_range, contact_person, contact_phone, is_verified, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, facilities)

        # Check and seed Transport Vehicles
        async with db.execute("SELECT COUNT(*) FROM transport_vehicles") as cursor:
            row = await cursor.fetchone()
            count = row[0] if row else 0

        if count == 0:
            vehicles = [
                ("TR-DWR-01", "Siddharoodha Kisan Logistics", "9845012345", "Tata Ace (1.5T)", "KA-25-AA-4412", 1.5, "Dharwad, Hubli, Haveri, Gadag", 350.0, 18.0, 200.0, 4.95, 1, now_str),
                ("TR-DWR-02", "Mahadev Agro Transport", "9741298765", "Pickup 407 (3T)", "KA-25-B-8910", 3.0, "Dharwad, Belagavi, Bagalkot, Hubli", 600.0, 24.0, 350.0, 4.90, 1, now_str),
                ("TR-BEL-01", "Kittur Rani Chennamma Haulers", "9980145678", "Eicher 14ft (5T)", "KA-22-C-1029", 5.0, "Belagavi, Dharwad, Uttara Kannada, Haveri", 950.0, 32.0, 500.0, 4.88, 1, now_str),
                ("TR-BLR-01", "Karnataka Green Reefer Logistics", "9880199887", "Reefer Van (4T Cold)", "KA-01-MJ-5511", 4.0, "Dharwad to Bengaluru / Mysuru express", 1500.0, 42.0, 600.0, 4.92, 1, now_str),
            ]
            await db.executemany("""
                INSERT OR IGNORE INTO transport_vehicles
                (id, provider_name, phone, vehicle_type, vehicle_number, carrying_capacity_tons, service_districts, base_fare, per_km_rate, loading_charge, rating, is_available, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, vehicles)

        # Check and seed Marketplace Listings
        async with db.execute("SELECT COUNT(*) FROM marketplace_listings") as cursor:
            row = await cursor.fetchone()
            count = row[0] if row else 0

        if count == 0:
            listings = [
                ("LIST-101", "USER-FARMER-1", "Basavaraj Patil", "9880123456", "Tomato", "Vegetables", 600.0, "kg", 42.0, "Grade A", "Today", "Varur Farm, Dharwad", 1, "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400", "ACTIVE", now_str),
                ("LIST-102", "USER-FARMER-2", "Ramesh Hegde", "9845011223", "Potato", "Vegetables", 1200.0, "kg", 24.0, "Grade A", "Yesterday", "Tadas Village, Haveri", 1, "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400", "ACTIVE", now_str),
                ("LIST-103", "USER-FARMER-3", "Anand Kulkarni", "9741255667", "Brinjal", "Vegetables", 400.0, "kg", 32.0, "Grade A", "Today", "Alnavar, Dharwad", 1, "https://images.unsplash.com/photo-1628773822503-930a84d0b135?w=400", "ACTIVE", now_str),
                ("LIST-104", "USER-FARMER-4", "Shivappa G", "9123499887", "Onion", "Vegetables", 2000.0, "kg", 28.0, "Grade A", "2 days ago", "Kundgol, Dharwad", 1, "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400", "ACTIVE", now_str),
                ("LIST-105", "USER-FARMER-5", "Preeti Deshmukh", "8384858687", "Chilli", "Vegetables", 350.0, "kg", 55.0, "Grade A", "Today", "Byadgi Road, Haveri", 1, "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=400", "ACTIVE", now_str)
            ]
            await db.executemany("""
                INSERT OR IGNORE INTO marketplace_listings
                (id, farmer_id, farmer_name, farmer_phone, vegetable, category, quantity, unit, price_per_unit, grade, harvest_date, pickup_location, delivery_available, image_url, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, listings)

        # Check and seed Multilingual Agricultural Knowledge Base
        async with db.execute("SELECT COUNT(*) FROM agricultural_knowledge_base") as cursor:
            row = await cursor.fetchone()
            kb_count = row[0] if row else 0

        if kb_count == 0:
            knowledge_entries = [
                ("KB-POTATO-PRICE", "potato_price", "ಆಲೂಗಡ್ಡೆ ಬೆಲೆ, ಆಲೂಗೆಡ್ಡೆ ಬೆಲೆ, ಆಲೂಗಡ್ಡೆ ದರ, ಆಲೂ ರೇಟ್", "आलू का भाव, आलू की कीमत, आलू का रेट, आलू मंडी भाव", "potato price, potato rate, cost of potato, potato mandi price", "price", "Potato",
                 "ಧಾರವಾಡ ಮತ್ತು ಕರ್ನಾಟಕ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ಇಂದು ಆಲೂಗಡ್ಡೆ ಬೆಲೆ ಪ್ರತಿ ಕೆಜಿಗೆ ಸರಾಸರಿ ₹20.00 (ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹2,000) ಆಗಿದೆ. ಮಾರುಕಟ್ಟೆ ಸ್ಥಿರವಾಗಿದೆ.",
                 "धारवाड़ और कर्नाटक मंडियों में आज आलू का भाव औसतन ₹20.00 प्रति किलो (₹2,000 प्रति क्विंटल) है। बाजार की स्थिति स्थिर है।",
                 "Today's potato price across Dharwad and Karnataka mandis averages ₹20.00/kg (₹2,000/quintal). Market trend is steady.",
                 "prices", now_str),

                ("KB-TOMATO-PRICE", "tomato_price", "ಟೊಮ್ಯಾಟೊ ಬೆಲೆ, ಟೊಮೆಟೊ ಬೆಲೆ, ಟೊಮ್ಯಾಟೊ ದರ", "टमाटर का भाव, टमाटर की कीमत, टमाटर का रेट", "tomato price, tomato rate, cost of tomato, tomato mandi price", "price", "Tomato",
                 "ಧಾರವಾಡ ಮತ್ತು ಹುಬ್ಬಳ್ಳಿ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಇಂದು ಉತ್ತಮ ದರ್ಜೆಯ ಟೊಮೆಟೊ ಬೆಲೆ ಪ್ರತಿ ಕೆಜಿಗೆ ₹28.00 (ಪ್ರತಿ 15 ಕೆಜಿ ಕ್ರೇಟ್‌ಗೆ ₹420) ಆಗಿದೆ.",
                 "धारवाड़ और हुबली एपीएमसी मंडी में आज उत्तम श्रेणी के टमाटर का भाव ₹28.00 प्रति किलो (प्रति 15 किलो क्रेट ₹420) है।",
                 "Today's Grade-A tomato price at Dharwad and Hubli APMC mandis is ₹28.00/kg (₹420 per 15 kg crate).",
                 "prices", now_str),

                ("KB-ONION-PRICE", "onion_price", "ಈರುಳ್ಳಿ ಬೆಲೆ, ಈರುಳ್ಳಿ ದರ, ಉಳ್ಳಾಗಡ್ಡಿ ಬೆಲೆ", "प्याज का भाव, प्याज की कीमत, प्याज का रेट", "onion price, onion rate, cost of onion", "price", "Onion",
                 "ಕರ್ನಾಟಕ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ಇಂದು ಈರುಳ್ಳಿ ಬೆಲೆ ಪ್ರತಿ ಕೆಜಿಗೆ ಸರಾಸರಿ ₹30.00 (ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹3,000) ಆಗಿದೆ.",
                 "कर्नाटक मंडियों में आज प्याज का भाव औसतन ₹30.00 प्रति किलो (₹3,000 प्रति क्विंटल) है।",
                 "Today's onion price in Karnataka mandis averages ₹30.00/kg (₹3,000/quintal).",
                 "prices", now_str),

                ("KB-CHILLI-PRICE", "chilli_price", "ಮೆಣಸಿನಕಾಯಿ ಬೆಲೆ, ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ, ಹಸಿಮೆಣಸಿನಕಾಯಿ ದರ", "मिर्च का भाव, हरी मिर्च का भाव, ब्याडगी मिर्च", "chilli price, green chilli rate, byadgi chilli price", "price", "Chilli",
                 "ಬ್ಯಾಡಗಿ ಮತ್ತು ಹಾವೇರಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಇಂದು ಒಣ ಮೆಣಸಿನಕಾಯಿ ದರ ಪ್ರತಿ ಕೆಜಿಗೆ ₹240-₹350 ಇದ್ದರೆ, ಹಸಿಮೆಣಸಿನಕಾಯಿ ₹60.00/ಕೆಜಿ ಆಗಿದೆ.",
                 "ब्याडगी और हावेरी मंडी में आज सूखी मिर्च ₹240-₹350 प्रति किलो और ताज़ी हरी मिर्च ₹60.00 प्रति किलो है।",
                 "In Byadgi and Haveri mandis, dry chilli trades at ₹240-₹350/kg, while fresh green chilli is ₹60.00/kg.",
                 "prices", now_str),

                ("KB-BRINJAL-PRICE", "brinjal_price", "ಬದನೆಕಾಯಿ ಬೆಲೆ, ಬದನೆಕಾಯಿ ದರ, ಗುಂಡು ಬದನೆ", "बैंगन का भाव, बैंगन की कीमत, बैंगन का रेट", "brinjal price, eggplant rate, cost of brinjal", "price", "Brinjal",
                 "ಧಾರವಾಡ ಎಪಿಎಂಸಿಯಲ್ಲಿ ಇಂದು ಹಸಿರು ಮತ್ತು ನೇರಳೆ ಬದನೆಕಾಯಿ ಬೆಲೆ ಪ್ರತಿ ಕೆಜಿಗೆ ₹24.00 (ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹2,400) ಆಗಿದೆ.",
                 "धारवाड़ एपीएमसी में आज बैंगन का भाव ₹24.00 प्रति किलो (₹2,400 प्रति क्विंटल) है।",
                 "Today's brinjal price at Dharwad APMC is ₹24.00/kg (₹2,400/quintal).",
                 "prices", now_str),

                ("KB-COLD-STORAGE", "cold_storage", "ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್, ಶೇಖರಣೆ, ಗೋದಾಮು, ದಾಸ್ತಾನು, ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ದರ", "कोल्ड स्टोरेज, भंडारण, गोदाम, कोल्ड स्टोरेज किराया", "cold storage, warehouse, storage cost, store vegetables, keep crop", "storage", "General",
                 "ಕರ್ನಾಟಕದಲ್ಲಿ ಕೆಎಸ್‌ಡಬ್ಲ್ಯೂಸಿ ಹುಬ್ಬಳ್ಳಿ ಮತ್ತು ವರೂರ್ ಕೋಲ್ಡ್ ಚೈನ್ ಸೌಲಭ್ಯಗಳು ಲಭ್ಯವಿದ್ದು, ಪ್ರತಿ ಟನ್‌ಗೆ ದಿನಕ್ಕೆ ₹12.50 ರಿಂದ ₹15.00 ರವರೆಗೆ ದರವಿರುತ್ತದೆ. ತಾಪಮಾನ 2°C ನಿಂದ 8°C ಇರುತ್ತದೆ.",
                 "कर्नाटक में केएसडब्ल्यूसी हुबली और वरूर कोल्ड चेन सुविधाएं उपलब्ध हैं, जिनका किराया ₹12.50 से ₹15.00 प्रति टन/दिन है। तापमान 2°C से 8°C नियंत्रित रहता है।",
                 "Verified cold storages like KSWC Hubli and Varur Mahadev Cold Chain are available in Karnataka at ₹12.50 to ₹15.00 per ton/day with 2°C to 8°C temperature control.",
                 "storage_facilities", now_str),

                ("KB-TRANSPORT", "transport", "ಸಾಗಣೆ ವಾಹನ, ಗಾಡಿ ಬಾಡಿಗೆ, ಲಾರಿ, ಟೆಂಪೋ, ಟ್ರಾಕ್ಟರ್, ವಾಹನ ಬುಕಿಂಗ್", "परिवहन वाहन, गाड़ी किराया, ट्रक, टेम्पो, वाहन बुकिंग", "transport, truck booking, tempo rent, vehicle for crops, farm transit", "transport", "General",
                 "ಟಾಟಾ ಏಸ್ (1.5 ಟನ್, ಮೂಲ ಬಾಡಿಗೆ ₹350 + ₹18/ಕಿಮೀ) ಮತ್ತು ಪಿಕಪ್ 407 (3 ಟನ್, ಮೂಲ ಬಾಡಿಗೆ ₹600 + ₹24/ಕಿಮೀ) ವಾಹನಗಳು ಪಿಕಪ್ ಮತ್ತು ಡೆಲಿವರಿ ಒಟಿಪಿ ಭದ್ರತೆಯೊಂದಿಗೆ ಲಭ್ಯವಿವೆ.",
                 "टाटा ऐस (1.5 टन, बेस किराया ₹350 + ₹18/किमी) और पिकअप 407 (3 टन, बेस किराया ₹600 + ₹24/किमी) वाहन सुरक्षित पिकअप व डिलीवरी ओटीपी के साथ उपलब्ध हैं।",
                 "Verified transport vehicles including Tata Ace (1.5T, base fare ₹350 + ₹18/km) and Pickup 407 (3T, base fare ₹600 + ₹24/km) are available with anti-theft OTP security.",
                 "transport_vehicles", now_str),

                ("KB-SCHEMES", "schemes", "ಸರ್ಕಾರಿ ಯೋಜನೆ, ರೈತ ಸಬ್ಸಿಡಿ, ಕಿಸಾನ್ ಸಮ್ಮಾನ್, ಕೃಷಿ ಭಾಗ್ಯ, ರೈತ ಸಿರಿ", "सरकारी योजनाएं, किसान सब्सिडी, किसान सम्मान निधि, कृषि भाग्य", "government schemes, farmer subsidy, pm kisan, raitha siri, krishi bhagya", "scheme", "General",
                 "ಕರ್ನಾಟಕದ ರೈತರಿಗೆ ಪಿಎಂ-ಕಿಸಾನ್ (ವಾರ್ಷಿಕ ₹6,000), ರೈತ ಸಿರಿ ಸಿರಿಧಾನ್ಯ ಪ್ರೋತ್ಸಾಹಧನ (ಹೆಕ್ಟೇರಿಗೆ ₹10,000) ಮತ್ತು ಕೃಷಿ ಭಾಗ್ಯ ಕೃಷಿ ಹೊಂಡ ಸಬ್ಸಿಡಿ (90% ವರೆಗೆ) ಯೋಜನೆಗಳು ಲಭ್ಯವಿವೆ.",
                 "कर्नाटक के किसानों के लिए पीएम-किसान (वार्षिक ₹6,000), रैथा सिरी मिलेट्स प्रोत्साहन (₹10,000/हेक्टेयर) और कृषि भाग्य खेत तालाब पर 90% तक की सब्सिडी उपलब्ध है।",
                 "Key government schemes for Karnataka farmers include PM-KISAN (₹6,000/year), Raitha Siri for millets (₹10,000/hectare), and Krishi Bhagya farm pond subsidy (up to 90%).",
                 "sarkar_schemes", now_str),

                ("KB-DRISHTI-SCAN", "quality_scan", "ಗುಣಮಟ್ಟ ತಪಾಸಣೆ, ರೋಗ ಪತ್ತೆ, ದೃಷ್ಟಿ ಸೇತು, ಕೊಳೆತ ತರಕಾರಿ, ಕೀಟ ಬಾಧೆ", "गुणवत्ता जांच, रोग पहचान, दृष्टि सेतु, सड़ी सब्जी, कीट क्षति", "quality scan, defect detection, drishti setu, rotten crop, disease check", "quality", "General",
                 "ದೃಷ್ಟಿ ಸೇತು ಕ್ಯಾಮೆರಾದಿಂದ ತರಕಾರಿಯ ಫೋಟೋ ತೆಗೆದು 10 ಬೆಳೆಗಳ ಮೇಲ್ಮೈ ಕೊಳೆತ, ರೋಗ ಮತ್ತು ಕಲೆಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ ಎ, ಬಿ, ಸಿ, ಡಿ ಗ್ರೇಡ್ ಮತ್ತು ಶೇಖರಣಾ ಸಲಹೆ ಪಡೆಯಬಹುದು.",
                 "दृष्टि सेतु कैमरे से सब्जी की तस्वीर लेकर 10 फसलों की सतह पर सड़न, रोग और धब्बों की जांच करके ग्रेड (ए, बी, सी, डी) और भंडारण सुझाव प्राप्त कर सकते हैं।",
                 "Drishti Setu scans vegetable photos across 10 crops, detecting surface decay, spots, and necrosis, returning Grade A to E with storage and selling urgency advice.",
                 "crop_scans", now_str),

                ("KB-SATYA-LEDGER", "satya_ledger", "ಸತ್ಯ ಲೆಡ್ಜರ್, ಧ್ವನಿ ಒಪ್ಪಂದ, ಡಿಜಿಟಲ್ ಒಪ್ಪಂದ, ವಂಚನೆ ಮುಕ್ತ, ಫಿಂಗರ್‌ಪ್ರಿಂಟ್ ಒಪ್ಪಂದ", "सत्य लेजर, वॉयस अनुबंध, डिजिटल एग्रीमेंट, धोखाधड़ी सुरक्षा, फिंगरप्रिंट अनुबंध", "satya ledger, voice contract, digital agreement, fraud proof, fingerprint contract", "contract", "General",
                 "ಸತ್ಯ ಲೆಡ್ಜರ್‌ನಲ್ಲಿ ಖರೀದಿದಾರ ಮತ್ತು ರೈತರ ನಡುವಿನ ಧ್ವನಿ ಒಪ್ಪಂದವನ್ನು ಎಸ್‌ಎಚ್‌ಎ-256 ಸೀಲ್ ಮತ್ತು ಬಯೋಮೆಟ್ರಿಕ್ ಹೆಬ್ಬೆರಳಿನ ಗುರುತಿನೊಂದಿಗೆ ಐಟಿ ಕಾಯ್ದೆ ಸೆಕ್ಷನ್ 65ಬಿ ಅಡಿಯಲ್ಲಿ ದಾಖಲಿಸಲಾಗುತ್ತದೆ.",
                 "सत्य लेजर में खरीदार और किसान के बीच मौखिक सौदे को SHA-256 डिजिटल सील और फिंगरप्रिंट बायोमेट्रिक के साथ आईटी एक्ट धारा 65B के तहत सुरक्षित किया जाता है।",
                 "Satya Ledger secures oral sale agreements between farmers and buyers with SHA-256 cryptographic seals and hardware fingerprint authentication under IT Act Section 65B.",
                 "contracts", now_str),

                ("KB-GREEN-MANDI", "green_mandi", "ಕಿಸಾನ್ ಡೈರೆಕ್ಟ್, ನೇರ ಮಾರಾಟ, ಹಸಿರು ಮಂಡಿ, ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ಮಾರಾಟ", "किसान डायरेक्ट, सीधी बिक्री, ग्रीन मंडी, बिना बिचौलियों के बिक्री", "kisan direct, green mandi, sell direct, zero commission, direct trade", "marketplace", "General",
                 "ಕಿಸಾನ್ ಡೈರೆಕ್ಟ್‌ನಲ್ಲಿ 0% ಮಧ್ಯವರ್ತಿ ಕಮಿಷನ್‌ನೊಂದಿಗೆ ನೇರವಾಗಿ ಚಿಲ್ಲರೆ ವ್ಯಾಪಾರಿಗಳು ಮತ್ತು ಗ್ರಾಹಕರಿಗೆ ಮಾರಾಟ ಮಾಡಬಹುದು. ಹಣವು ಎಸ್ಕ್ರೋ ಖಾತೆಯಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ.",
                 "किसान डायरेक्ट में 0% बिचौलिया कमीशन के साथ सीधे खुदरा विक्रेताओं और ग्राहकों को फसल बेच सकते हैं। भुगतान एस्क्रो खाते में सुरक्षित रहता है।",
                 "Kisan Direct enables direct crop sales to retailers with 0% middleman commission. Buyer funds are held in secure escrow until verified delivery OTP is entered.",
                 "marketplace_listings", now_str),

                ("KB-HARVEST-RESCUE", "harvest_rescue", "ಸುಗ್ಗಿ ರಕ್ಷಣೆ, ಕೊಯ್ಲು ನೋಂದಣಿ, ಹಾರ್ವೆಸ್ಟ್ ರೆಸ್ಕ್ಯೂ, ಜಂಟಿ ಸಾಗಣೆ, ಪೂಲಿಂಗ್, ದಾಸ್ತಾನು ನಿರ್ಧಾರ", "फसल बचाव, हार्वेस्ट रेस्क्यू, फसल पंजीकरण, साझा परिवहन, पूलिंग, स्मार्ट भंडारण", "harvest rescue, harvest registration, crop pooling, shared transport, smart storage decision, buyer matching", "harvest_rescue", "General",
                 "ಹಾರ್ವೆಸ್ಟ್ ರೆಸ್ಕ್ಯೂ AI ರೈತರಿಗೆ ಕೊಯ್ಲು ನೋಂದಣಿ, ಭವಿಷ್ಯ ಬೆಲೆ ಹೋಲಿಕೆ, ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ಮತ್ತು ಗ್ರಾಮ ಮಟ್ಟದ ಜಂಟಿ ವಾಹನ ಸಾಗಣೆ (ಪೂಲಿಂಗ್) ಮೂಲಕ 60% ಸಾಗಣೆ ವೆಚ್ಚ ಉಳಿಸಲು ನೆರವಾಗುತ್ತದೆ.",
                 "हार्वेस्ट रेस्क्यू AI किसानों को फसल पंजीकरण, भविष्य मूल्य तुलना, कोल्ड स्टोरेज और ग्राम-स्तरीय साझा वाहन पूलिंग से 60% तक परिवहन लागत बचाने में मदद करता है।",
                 "Harvest Rescue AI empowers farmers to register harvest lots, compare immediate vs stored selling options, match with verified buyers, and pool village transport loads to save up to 60% on logistics.",
                 "harvest_lots", now_str)
            ]
            await db.executemany("""
                INSERT OR IGNORE INTO agricultural_knowledge_base
                (id, topic, keywords_kn, keywords_hi, keywords_en, intent, crop, answer_kn, answer_hi, answer_en, source_table, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, knowledge_entries)

        # Check and seed default village pooling group
        async with db.execute("SELECT COUNT(*) FROM harvest_pools") as cursor:
            row = await cursor.fetchone()
            pool_count = row[0] if row else 0

        if pool_count == 0:
            sample_pools = [
                ("POOL-HUB-01", "9880123456", "Basavaraj Patil", "Varur", "Hubli APMC Yard", "Tata Ace (1.5T)", 1500.0, 750.0, 350.0, 18.0, 24.0, 782.0, "2026-11-12", "Morning (07:00 - 11:00)", "OPEN", None, "419082", "738190", now_str),
                ("POOL-BLR-02", "9845011223", "Ramesh Hegde", "Kundgol", "Bengaluru APMC Yard", "Pickup 407 (3T)", 3000.0, 1400.0, 600.0, 24.0, 410.0, 10440.0, "2026-11-14", "Overnight Dispatch", "OPEN", None, "552109", "881234", now_str)
            ]
            await db.executemany("""
                INSERT OR IGNORE INTO harvest_pools
                (id, creator_phone, creator_name, village, destination_mandi, vehicle_type, max_capacity_kg, current_weight_kg, base_fare, per_km_rate, estimated_distance_km, total_fare, scheduled_date, delivery_window, status, transport_booking_id, pickup_otp, delivery_otp, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, sample_pools)

        await db.commit()
