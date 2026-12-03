import sqlite3
import os
import datetime

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "gramsetu.db"))

def migrate():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    print(f"Connecting to database at {DB_PATH}...")

    # Enable WAL mode
    cur.execute("PRAGMA journal_mode = WAL")
    cur.execute("PRAGMA busy_timeout = 30000")

    # 1. Storage Owners Table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS storage_owners (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        name TEXT NOT NULL,
        phone TEXT UNIQUE NOT NULL,
        email TEXT,
        company_name TEXT NOT NULL,
        trade_license TEXT,
        pan_or_gst TEXT,
        state TEXT DEFAULT 'Karnataka',
        district TEXT DEFAULT 'Dharwad',
        is_verified INTEGER DEFAULT 1,
        rating REAL DEFAULT 4.8,
        created_at TEXT NOT NULL
    )
    """)

    # 2. Check and expand storage_facilities table
    cur.execute("PRAGMA table_info(storage_facilities)")
    existing_facility_cols = [c[1] for c in cur.fetchall()]
    
    new_facility_cols = [
        ("owner_id", "TEXT DEFAULT 'OWNER-DEFAULT'"),
        ("email", "TEXT"),
        ("state", "TEXT DEFAULT 'Karnataka'"),
        ("village", "TEXT DEFAULT 'Varur'"),
        ("gps_lat", "REAL DEFAULT 15.3647"),
        ("gps_lon", "REAL DEFAULT 75.1240"),
        ("packaging_types", "TEXT DEFAULT 'Crates, Gunny Bags, Bins'"),
        ("min_duration_days", "INTEGER DEFAULT 1"),
        ("max_duration_days", "INTEGER DEFAULT 180"),
        ("operating_hours", "TEXT DEFAULT '06:00 - 22:00'"),
        ("loading_unloading_charge_per_kg", "REAL DEFAULT 0.05"),
        ("price_per_kg_day", "REAL DEFAULT 0.15"),
        ("confirmed_reservations_mt", "REAL DEFAULT 0.0"),
        ("stored_inventory_mt", "REAL DEFAULT 0.0"),
        ("license_doc_url", "TEXT"),
        ("image_urls", "TEXT"),
        ("rating", "REAL DEFAULT 4.8")
    ]

    for col_name, col_def in new_facility_cols:
        if col_name not in existing_facility_cols:
            print(f"Adding column {col_name} to storage_facilities...")
            cur.execute(f"ALTER TABLE storage_facilities ADD COLUMN {col_name} {col_def}")

    # 3. Storage Capacity Slots (Chambers / Sections)
    cur.execute("""
    CREATE TABLE IF NOT EXISTS storage_capacity_slots (
        id TEXT PRIMARY KEY,
        facility_id TEXT NOT NULL,
        chamber_number TEXT NOT NULL,
        slot_type TEXT DEFAULT 'Cold Chamber',
        target_crop TEXT DEFAULT 'Tomato / Vegetables',
        total_capacity_mt REAL NOT NULL,
        occupied_mt REAL DEFAULT 0.0,
        reserved_mt REAL DEFAULT 0.0,
        temperature_c REAL DEFAULT 10.0,
        humidity_pct REAL DEFAULT 90.0,
        status TEXT DEFAULT 'ACTIVE',
        created_at TEXT NOT NULL,
        FOREIGN KEY(facility_id) REFERENCES storage_facilities(id)
    )
    """)

    # 4. Check and expand storage_bookings table
    cur.execute("PRAGMA table_info(storage_bookings)")
    existing_booking_cols = [c[1] for c in cur.fetchall()]

    new_booking_cols = [
        ("harvest_lot_id", "TEXT"),
        ("crop_lot_id", "TEXT"),
        ("actual_quantity_received_mt", "REAL DEFAULT 0.0"),
        ("actual_quantity_released_mt", "REAL DEFAULT 0.0"),
        ("chamber_rack_no", "TEXT DEFAULT 'Chamber-A1'"),
        ("storage_type", "TEXT DEFAULT 'Cold Storage'"),
        ("packaging_type", "TEXT DEFAULT 'Plastic Crates (25kg)'"),
        ("arrival_time", "TEXT"),
        ("reservation_expiry", "TEXT"),
        ("final_cost", "REAL"),
        ("handling_charge", "REAL DEFAULT 0.0"),
        ("cess_charge", "REAL DEFAULT 0.0"),
        ("invoice_id", "TEXT"),
        ("payment_status", "TEXT DEFAULT 'PENDING'"),
        ("owner_remarks", "TEXT"),
        ("updated_at", "TEXT")
    ]

    for col_name, col_def in new_booking_cols:
        if col_name not in existing_booking_cols:
            print(f"Adding column {col_name} to storage_bookings...")
            cur.execute(f"ALTER TABLE storage_bookings ADD COLUMN {col_name} {col_def}")

    # 5. Stored Inventory Table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS stored_inventory (
        id TEXT PRIMARY KEY,
        booking_id TEXT NOT NULL,
        facility_id TEXT NOT NULL,
        farmer_id TEXT,
        farmer_phone TEXT NOT NULL,
        farmer_name TEXT NOT NULL,
        harvest_lot_id TEXT,
        crop_name TEXT NOT NULL,
        variety TEXT DEFAULT 'Hybrid',
        quantity_received_kg REAL NOT NULL,
        quantity_stored_kg REAL NOT NULL,
        quantity_released_kg REAL DEFAULT 0.0,
        packaging_type TEXT DEFAULT 'Plastic Crates',
        chamber_rack_no TEXT NOT NULL,
        date_received TEXT NOT NULL,
        expected_release_date TEXT NOT NULL,
        actual_release_date TEXT,
        quality_at_arrival TEXT DEFAULT 'Good Condition (Grade A)',
        quality_at_release TEXT,
        daily_storage_rate_kg REAL DEFAULT 0.15,
        accrued_storage_cost REAL DEFAULT 0.0,
        storage_status TEXT DEFAULT 'STORED',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY(booking_id) REFERENCES storage_bookings(id),
        FOREIGN KEY(facility_id) REFERENCES storage_facilities(id)
    )
    """)

    # 6. Storage Activity & Status Logs
    cur.execute("""
    CREATE TABLE IF NOT EXISTS storage_activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_id TEXT,
        facility_id TEXT,
        inventory_id TEXT,
        previous_status TEXT,
        new_status TEXT NOT NULL,
        actor_role TEXT NOT NULL,
        actor_id TEXT NOT NULL,
        remarks TEXT,
        timestamp TEXT NOT NULL
    )
    """)

    # 7. Transport Providers Table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS transport_providers (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        name TEXT NOT NULL,
        phone TEXT UNIQUE NOT NULL,
        email TEXT,
        agency_name TEXT NOT NULL,
        trade_license TEXT,
        fleet_size INTEGER DEFAULT 1,
        state TEXT DEFAULT 'Karnataka',
        district TEXT DEFAULT 'Dharwad',
        is_verified INTEGER DEFAULT 1,
        rating REAL DEFAULT 4.9,
        created_at TEXT NOT NULL
    )
    """)

    # 8. Drivers Table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS drivers (
        id TEXT PRIMARY KEY,
        provider_id TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT UNIQUE NOT NULL,
        license_number TEXT NOT NULL,
        license_expiry TEXT,
        assigned_vehicle_id TEXT,
        is_verified INTEGER DEFAULT 1,
        availability_status TEXT DEFAULT 'AVAILABLE',
        current_lat REAL DEFAULT 15.3647,
        current_lon REAL DEFAULT 75.1240,
        last_active_at TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY(provider_id) REFERENCES transport_providers(id)
    )
    """)

    # 9. Check and expand transport_vehicles table
    cur.execute("PRAGMA table_info(transport_vehicles)")
    existing_veh_cols = [c[1] for c in cur.fetchall()]

    new_veh_cols = [
        ("provider_id", "TEXT DEFAULT 'PROV-DEFAULT'"),
        ("driver_id", "TEXT"),
        ("category", "TEXT DEFAULT 'Tata Ace (1.5T)'"),
        ("model", "TEXT DEFAULT 'Tata Ace Gold BS6'"),
        ("body_type", "TEXT DEFAULT 'Closed Tarpaulin'"),
        ("is_refrigerated", "INTEGER DEFAULT 0"),
        ("min_trip_charge", "REAL DEFAULT 350.0"),
        ("unloading_charge", "REAL DEFAULT 150.0"),
        ("toll_charges_included", "INTEGER DEFAULT 1"),
        ("rc_number", "TEXT"),
        ("insurance_policy", "TEXT"),
        ("fitness_valid_until", "TEXT"),
        ("is_verified", "INTEGER DEFAULT 1"),
        ("operating_corridor", "TEXT DEFAULT 'Hubballi - Dharwad - Belagavi'"),
        ("current_lat", "REAL DEFAULT 15.3647"),
        ("current_lon", "REAL DEFAULT 75.1240")
    ]

    for col_name, col_def in new_veh_cols:
        if col_name not in existing_veh_cols:
            print(f"Adding column {col_name} to transport_vehicles...")
            cur.execute(f"ALTER TABLE transport_vehicles ADD COLUMN {col_name} {col_def}")

    # 10. Check and expand transport_bookings table
    cur.execute("PRAGMA table_info(transport_bookings)")
    existing_trn_cols = [c[1] for c in cur.fetchall()]

    new_trn_cols = [
        ("harvest_lot_id", "TEXT"),
        ("pool_id", "TEXT"),
        ("provider_id", "TEXT"),
        ("driver_id", "TEXT"),
        ("actual_distance_km", "REAL"),
        ("receiver_name", "TEXT"),
        ("receiver_phone", "TEXT"),
        ("special_instructions", "TEXT"),
        ("pickup_confirmed_at", "TEXT"),
        ("delivered_at", "TEXT"),
        ("actual_quantity_loaded_tons", "REAL"),
        ("actual_quantity_delivered_tons", "REAL"),
        ("dispute_status", "TEXT DEFAULT 'NONE'"),
        ("dispute_reason", "TEXT"),
        ("final_fare", "REAL"),
        ("payment_status", "TEXT DEFAULT 'PENDING'"),
        ("updated_at", "TEXT")
    ]

    for col_name, col_def in new_trn_cols:
        if col_name not in existing_trn_cols:
            print(f"Adding column {col_name} to transport_bookings...")
            cur.execute(f"ALTER TABLE transport_bookings ADD COLUMN {col_name} {col_def}")

    # 11. Trip Live Tracking (Uber-style GPS telemetry)
    cur.execute("""
    CREATE TABLE IF NOT EXISTS trip_tracking (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_id TEXT NOT NULL,
        driver_id TEXT,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        speed_kmh REAL DEFAULT 0.0,
        heading REAL DEFAULT 0.0,
        accuracy_meters REAL DEFAULT 5.0,
        battery_pct INTEGER DEFAULT 95,
        trip_status TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        FOREIGN KEY(booking_id) REFERENCES transport_bookings(id)
    )
    """)

    # 12. Delivery Proofs Table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS delivery_proofs (
        id TEXT PRIMARY KEY,
        booking_id TEXT NOT NULL,
        harvest_lot_id TEXT,
        receiver_name TEXT NOT NULL,
        receiver_phone TEXT NOT NULL,
        quantity_loaded_kg REAL NOT NULL,
        quantity_delivered_kg REAL NOT NULL,
        quantity_damaged_kg REAL DEFAULT 0.0,
        pickup_timestamp TEXT NOT NULL,
        delivery_timestamp TEXT NOT NULL,
        pickup_otp_verified INTEGER DEFAULT 1,
        delivery_otp_verified INTEGER DEFAULT 1,
        proof_photo_url TEXT,
        receiver_signature_digest TEXT,
        weighbridge_slip_no TEXT,
        remarks TEXT,
        dispute_status TEXT DEFAULT 'NONE',
        created_at TEXT NOT NULL,
        FOREIGN KEY(booking_id) REFERENCES transport_bookings(id)
    )
    """)

    # 13. Transport Status & Audit Logs
    cur.execute("""
    CREATE TABLE IF NOT EXISTS transport_status_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_id TEXT NOT NULL,
        previous_status TEXT,
        new_status TEXT NOT NULL,
        actor_role TEXT NOT NULL,
        actor_id TEXT NOT NULL,
        lat REAL,
        lon REAL,
        remarks TEXT,
        timestamp TEXT NOT NULL
    )
    """)

    # 14. Create Indexes for High-Concurrency Performance
    cur.execute("CREATE INDEX IF NOT EXISTS idx_storage_bookings_lot ON storage_bookings(harvest_lot_id)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_storage_bookings_fac ON storage_bookings(facility_id, status)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_stored_inv_fac ON stored_inventory(facility_id, storage_status)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_stored_inv_farmer ON stored_inventory(farmer_phone)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_trn_bookings_lot ON transport_bookings(harvest_lot_id)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_trn_bookings_driver ON transport_bookings(driver_id, status)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_trip_tracking_book ON trip_tracking(booking_id, timestamp)")

    conn.commit()
    print("Database migration successfully completed!")

    # Verify seed records
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # Seed default storage owner if empty
    cur.execute("SELECT COUNT(*) FROM storage_owners")
    if cur.fetchone()[0] == 0:
        print("Seeding storage owners...")
        cur.execute("""
        INSERT INTO storage_owners (id, user_id, name, phone, email, company_name, trade_license, state, district, is_verified, created_at)
        VALUES ('OWNER-HUB-01', 'USR-OWNER-01', 'Mallikarjun Shettar', '9448112233', 'shettar.coldstore@gmail.com', 'Shettar Agro Cold Storage & Logistics', 'KA-WH-HUB-2024-88', 'Karnataka', 'Dharwad', 1, ?)
        """, (now_str,))
        cur.execute("""
        INSERT INTO storage_owners (id, user_id, name, phone, email, company_name, trade_license, state, district, is_verified, created_at)
        VALUES ('OWNER-DWR-02', 'USR-OWNER-02', 'Basappa Kulkarni', '9845114455', 'kulkarni.warehouse@gmail.com', 'Dharwad Gramin Warehousing Corp', 'KA-WH-DWR-2023-14', 'Karnataka', 'Dharwad', 1, ?)
        """, (now_str,))

    # Seed default transport provider and drivers if empty
    cur.execute("SELECT COUNT(*) FROM transport_providers")
    if cur.fetchone()[0] == 0:
        print("Seeding transport providers and drivers...")
        cur.execute("""
        INSERT INTO transport_providers (id, user_id, name, phone, email, agency_name, trade_license, fleet_size, state, district, is_verified, created_at)
        VALUES ('PROV-HUB-01', 'USR-PROV-01', 'Anand Kulkarni', '9880556677', 'anand.logistics@gmail.com', 'Karnataka Kisan Express Logistics', 'KA-TRN-HUB-9912', 6, 'Karnataka', 'Dharwad', 1, ?)
        """, (now_str,))

        cur.execute("""
        INSERT INTO drivers (id, provider_id, name, phone, license_number, assigned_vehicle_id, is_verified, availability_status, created_at)
        VALUES ('DRV-KA-01', 'PROV-HUB-01', 'Santosh Madar', '9845012345', 'KA-25-2018-004512', 'TRN-ACE-01', 1, 'AVAILABLE', ?)
        """, (now_str,))
        cur.execute("""
        INSERT INTO drivers (id, provider_id, name, phone, license_number, assigned_vehicle_id, is_verified, availability_status, created_at)
        VALUES ('DRV-KA-02', 'PROV-HUB-01', 'Praveen Goudar', '9741098765', 'KA-25-2019-009823', 'TRN-PICKUP-02', 1, 'AVAILABLE', ?)
        """, (now_str,))

    conn.commit()
    conn.close()
    print("Migration and initial seed verification finished.")

if __name__ == "__main__":
    migrate()
