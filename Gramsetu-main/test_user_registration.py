"""
Demonstration Script: Register New Login Details & Inspect How It Is Stored
"""
import asyncio
import os
import sqlite3
from datetime import datetime

# Adjust path to import from backend
import sys
sys.path.insert(0, os.path.abspath('backend'))

from database import init_db, get_db
from routers.auth import register_user, login_user, RegisterRequest, LoginRequest

async def main():
    print("=" * 70)
    print("      DEMONSTRATING USER LOGIN INSERTION & DATABASE PERSISTENCE")
    print("=" * 70)

    # 1. Initialize database schema
    await init_db()

    # Define new user credentials
    new_user_data = {
        "name": "Sayma Saikaldar",
        "phone": "9880556677",
        "password": "SecurePassword123",
        "pin": "5678",
        "role": "farmer",
        "village": "Varur",
        "district": "Dharwad",
        "taluk": "Hubli",
        "land_acres": 3.5,
        "primary_crops": "Tomato, Green Chilli, Onion"
    }

    print(f"\n[STEP 1] Entering New User Login Details:")
    for k, v in new_user_data.items():
        if k in ("password", "pin"):
            print(f"  - {k:<15}: {v} (will be hashed with SHA-256)")
        else:
            print(f"  - {k:<15}: {v}")

    # Check if user already exists (e.g. from previous run)
    db = await get_db()
    async with db.execute("SELECT id FROM users WHERE phone = ?", (new_user_data["phone"],)) as c:
        existing = await c.fetchone()
    await db.close()

    if existing:
        print(f"\n(Note: User with phone {new_user_data['phone']} already registered with ID {existing['id']}. Skipping duplicate insert.)")
    else:
        print(f"\n[STEP 2] Calling /auth/register endpoint (Executing ACID Transaction)...")
        reg_payload = RegisterRequest(**new_user_data)
        result = await register_user(reg_payload)
        print("  -> Registration Successful!")
        print(f"  -> Generated User ID : {result['user_id']}")
        print(f"  -> Storage Targets   : {result['storage_details']['table_user']} & {result['storage_details']['table_profile']}")

    # 2. Test Login Authentication
    print(f"\n[STEP 3] Authenticating Login (/auth/login with Phone & PIN)...")
    login_payload = LoginRequest(phone=new_user_data["phone"], pin=new_user_data["pin"])
    login_result = await login_user(login_payload)
    print(f"  -> {login_result['message']}")
    print(f"  -> Session Token     : {login_result['session_token']}")
    print(f"  -> User Profile Info : Name={login_result['user']['name']}, Role={login_result['user']['role']}, Village={login_result['user']['village']}")

    # 3. Direct SQLite Verification from disk
    print(f"\n[STEP 4] Inspecting SQLite Disk File ('backend/gramsetu.db')...")
    conn = sqlite3.connect('backend/gramsetu.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    print("\n--- Record Stored in 'users' Table ---")
    cursor.execute("SELECT id, name, phone, email, role, password_hash, pin, is_verified, created_at FROM users WHERE phone = ?", (new_user_data["phone"],))
    u = cursor.fetchone()
    if u:
        for col in u.keys():
            val = u[col]
            if col == "password_hash":
                print(f"  {col:<16}: {val[:20]}... [SHA-256 Hash - Never stored in plain text]")
            else:
                print(f"  {col:<16}: {val}")

    print("\n--- Record Stored in 'farmer_profiles' Table ---")
    cursor.execute("SELECT * FROM farmer_profiles WHERE user_id = ?", (u["id"],))
    fp = cursor.fetchone()
    if fp:
        for col in fp.keys():
            print(f"  {col:<16}: {fp[col]}")

    print("\n--- Automatic Notification Record in 'notifications' Table ---")
    cursor.execute("SELECT * FROM notifications WHERE recipient_phone = ? ORDER BY id DESC LIMIT 1", (new_user_data["phone"],))
    notif = cursor.fetchone()
    if notif:
        for col in notif.keys():
            print(f"  {col:<16}: {notif[col]}")

    conn.close()
    print("\n" + "=" * 70)
    print(" VERIFICATION COMPLETE: Data is permanently stored on disk.")
    print("=" * 70)

if __name__ == "__main__":
    asyncio.run(main())
