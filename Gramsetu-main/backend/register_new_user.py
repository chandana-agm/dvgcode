"""
Interactive Script: Register New User Login Details & Check How It Is Stored
Allows registering any user (Farmer / Buyer / Transporter) and immediately
inspects the exact rows inserted into 'gramsetu.db'.
"""

import sqlite3
import os
import hashlib
import uuid
from datetime import datetime
import sys

# Smart path detection for gramsetu.db
possible_paths = [
    os.path.join(os.path.dirname(__file__), "gramsetu.db"),
    os.path.join(os.path.dirname(__file__), "backend", "gramsetu.db"),
    os.path.abspath("gramsetu.db"),
    os.path.abspath("backend/gramsetu.db"),
    r"C:\Users\SAIYAMA\Downloads\Gramsetu-main\backend\gramsetu.db"
]

DB_PATH = next((p for p in possible_paths if os.path.exists(p)), possible_paths[0])

def hash_password(password: str) -> str:
    """Computes SHA-256 hash of password for security"""
    salt = "GramSetu_SecureSalt_2026"
    return hashlib.sha256(f"{salt}:{password}".encode("utf-8")).hexdigest()

def register_user(
    name: str,
    phone: str,
    password: str = "SecurePass123",
    pin: str = "5678",
    role: str = "farmer",
    village: str = "Varur",
    district: str = "Dharwad",
    taluk: str = "Hubli",
    land_acres: float = 3.0,
    primary_crops: str = "Tomato, Onion, Chilli"
):
    print("=" * 75)
    print("           GRAM-SETU AI - NEW USER REGISTRATION & STORAGE INSPECTION")
    print("=" * 75)
    print(f"Target Database: {os.path.abspath(DB_PATH)}")

    if not os.path.exists(DB_PATH):
        print(f"Error: Database not found at {DB_PATH}")
        return

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    # Step 1: Check if phone already registered
    cursor.execute("SELECT id, name, phone FROM users WHERE phone = ?", (phone.strip(),))
    existing = cursor.fetchone()
    if existing:
        print(f"\n[INFO] User with phone '{phone}' already exists: ID={existing['id']}, Name='{existing['name']}'")
        user_id = existing['id']
    else:
        # Step 2: Generate Unique ID and Hash Password
        user_id = f"USR-KA-{uuid.uuid4().hex[:8].upper()}"
        pwd_hash = hash_password(password)
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        email = f"{phone.strip()}@gramsetu.in"

        print(f"\n[STEP 1] Data Prepared For Storage:")
        print(f"  - User ID       : {user_id}")
        print(f"  - Name          : {name}")
        print(f"  - Phone         : {phone}")
        print(f"  - Role          : {role}")
        print(f"  - Plain Password: {password}")
        print(f"  - Stored Hash   : {pwd_hash[:25]}... (SHA-256 cryptographic protection)")
        print(f"  - Security PIN  : {pin}")
        print(f"  - Village       : {village}, {district}")

        # Step 3: Insert into 'users' table
        print(f"\n[STEP 2] Executing SQL INSERT into 'users' table...")
        cursor.execute("""
            INSERT INTO users (id, phone, email, name, role, password_hash, pin, language, is_verified, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'kn', 1, ?)
        """, (user_id, phone.strip(), email, name, role, pwd_hash, pin, now_str))

        # Step 4: Insert into 'farmer_profiles' table (if farmer)
        if role.lower() == "farmer":
            print(f"[STEP 3] Executing SQL INSERT into 'farmer_profiles' table...")
            cursor.execute("""
                INSERT OR REPLACE INTO farmer_profiles 
                (user_id, land_acres, state, district, taluk, village, primary_crops, irrigation_type, kyc_status, updated_at)
                VALUES (?, ?, 'Karnataka', ?, ?, ?, ?, 'Borewell / Drip', 'VERIFIED', ?)
            """, (user_id, land_acres, district, taluk, village, primary_crops, now_str))

        # Step 5: Insert welcome notification
        print(f"[STEP 4] Executing SQL INSERT into 'notifications' table...")
        cursor.execute("""
            INSERT INTO notifications (recipient_phone, title, message, type, is_read, created_at)
            VALUES (?, ?, ?, 'SUCCESS', 0, ?)
        """, (phone.strip(), f"Welcome to Gram-Setu AI, {name}!", f"Account {user_id} registered. Village: {village}.", now_str))

        # Step 6: Atomic Disk Commit
        print(f"[STEP 5] Committing transaction to disk: conn.commit() [ACID Write]")
        conn.commit()
        print("  -> Write successful! Data is permanently committed to gramsetu.db.")

    # Step 7: Verify what was stored by reading back from SQLite
    print("\n" + "=" * 75)
    print(" [READ-BACK VERIFICATION: EXACT DATA STORED IN SQLite]")
    print("=" * 75)

    print("\n1. Row in 'users' Table:")
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    u_row = cursor.fetchone()
    if u_row:
        for k in u_row.keys():
            val = u_row[k]
            if k == "password_hash":
                print(f"   {k:<18}: {val[:30]}... (SHA-256)")
            else:
                print(f"   {k:<18}: {val}")

    print("\n2. Row in 'farmer_profiles' Table:")
    cursor.execute("SELECT * FROM farmer_profiles WHERE user_id = ?", (user_id,))
    p_row = cursor.fetchone()
    if p_row:
        for k in p_row.keys():
            print(f"   {k:<18}: {p_row[k]}")

    print("\n3. Row in 'notifications' Table:")
    cursor.execute("SELECT * FROM notifications WHERE recipient_phone = ? ORDER BY id DESC LIMIT 1", (phone.strip(),))
    n_row = cursor.fetchone()
    if n_row:
        for k in n_row.keys():
            print(f"   {k:<18}: {n_row[k]}")

    conn.close()

if __name__ == "__main__":
    if len(sys.argv) >= 3:
        name_arg = sys.argv[1]
        phone_arg = sys.argv[2]
        pwd_arg = sys.argv[3] if len(sys.argv) > 3 else "Secure123"
        pin_arg = sys.argv[4] if len(sys.argv) > 4 else "5678"
        village_arg = sys.argv[5] if len(sys.argv) > 5 else "Varur"
        register_user(name=name_arg, phone=phone_arg, password=pwd_arg, pin=pin_arg, village=village_arg)
    else:
        register_user(
            name="Sayma Saikaldar",
            phone="9880556677",
            password="MyAgriPassword@2026",
            pin="4321",
            role="farmer",
            village="Varur",
            district="Dharwad",
            taluk="Hubli",
            land_acres=4.0,
            primary_crops="Tomato, Green Chilli, Onion"
        )
