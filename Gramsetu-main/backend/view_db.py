"""
GRAM-SETU AI - Database Viewer & Real-Time Record Inspector
Usage:
    python view_db.py             # View summary of all tables and recent entries
    python view_db.py users       # View all registered users
    python view_db.py harvest_lots # View all rows in 'harvest_lots' table
    python view_db.py contracts    # View all rows in 'contracts' table
"""

import sys
import os
import sqlite3

# Automatically locate gramsetu.db whether running from root or backend folder
possible_paths = [
    os.path.join(os.path.dirname(__file__), "gramsetu.db"),
    os.path.join(os.path.dirname(__file__), "backend", "gramsetu.db"),
    os.path.abspath("gramsetu.db"),
    os.path.abspath("backend/gramsetu.db"),
    r"C:\Users\SAIYAMA\Downloads\Gramsetu-main\backend\gramsetu.db"
]

DB_PATH = next((p for p in possible_paths if os.path.exists(p)), possible_paths[0])

def show_summary():
    if not os.path.exists(DB_PATH):
        print(f"Error: Database file not found at: {DB_PATH}")
        return
        
    print("=" * 70)
    print("           GRAM-SETU AI - DATABASE OVERVIEW")
    print(f" Database Location: {os.path.abspath(DB_PATH)}")
    print(f" Database Size:     {os.path.getsize(DB_PATH) / 1024:.1f} KB")
    print("=" * 70)

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;")
    tables = [r[0] for r in cursor.fetchall() if not r[0].startswith('sqlite_')]

    print("\n[ACTIVE DATABASE TABLES & RECORD COUNTS]")
    for i, t in enumerate(tables, 1):
        cursor.execute(f"SELECT COUNT(*) FROM {t}")
        cnt = cursor.fetchone()[0]
        print(f" {i:2d}. {t:<28} : {cnt:>4d} records")

    print("\n" + "=" * 70)
    print(" [REGISTERED USERS & LOGIN PROFILES (In 'users' & 'farmer_profiles')]")
    print("=" * 70)
    cursor.execute("""
        SELECT u.id, u.name, u.phone, u.role, u.pin, u.created_at,
               f.village, f.district, f.primary_crops
        FROM users u
        LEFT JOIN farmer_profiles f ON u.id = f.user_id
        ORDER BY u.created_at DESC LIMIT 5
    """)
    u_rows = cursor.fetchall()
    if u_rows:
        for u in u_rows:
            print(f" * User: {u['name']} (ID: {u['id']}) | Phone: {u['phone']} | Role: {u['role']}")
            print(f"   PIN: {u['pin']} | Village: {u['village']}, {u['district']} | Crops: {u['primary_crops']} | Date: {u['created_at']}")
            print("-" * 70)
    else:
        print(" (No users registered yet)")

    print("\n" + "=" * 70)
    print(" [LATEST HARVEST RESCUE LOTS (Newest Data In 'harvest_lots')]")
    print("=" * 70)
    cursor.execute("""
        SELECT id, farmer_name, crop, weight_kg, village, expected_price_per_unit, status, created_at 
        FROM harvest_lots 
        ORDER BY created_at DESC LIMIT 5
    """)
    rows = cursor.fetchall()
    if rows:
        for r in rows:
            print(f" * Lot ID: {r['id']} | Farmer: {r['farmer_name']} | Crop: {r['crop']} ({r['weight_kg']} kg)")
            print(f"   Village: {r['village']} | Price: Rs.{r['expected_price_per_unit']}/kg | Status: {r['status']} | Date: {r['created_at']}")
            print("-" * 70)
    else:
        print(" (No harvest lots registered yet)")

    print("\n" + "=" * 70)
    print(" [LATEST DIGITAL AGREEMENTS (In 'contracts')]")
    print("=" * 70)
    cursor.execute("""
        SELECT id, farmer, buyer, commodity, agreed_price, sha256_hash, timestamp 
        FROM contracts 
        ORDER BY timestamp DESC LIMIT 5
    """)
    rows = cursor.fetchall()
    if rows:
        for r in rows:
            sha = r['sha256_hash'][:16] + '...' if r['sha256_hash'] else 'N/A'
            print(f" * Contract: {r['id']} | Farmer: {r['farmer']} | Buyer: {r['buyer']}")
            print(f"   Commodity: {r['commodity']} @ Rs.{r['agreed_price']} | SHA-256: {sha} | Time: {r['timestamp']}")
            print("-" * 70)
    else:
        print(" (No contracts created yet)")

    conn.close()
    print("\nTip: To view any specific table in full, run:")
    print("     python view_db.py <table_name>")

def show_table(table_name):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute(f"SELECT * FROM {table_name} ORDER BY rowid DESC LIMIT 20")
        rows = cursor.fetchall()
        if not rows:
            print(f"\nTable '{table_name}' is currently empty (0 rows).")
            return
        print(f"\nShowing latest {len(rows)} records in table '{table_name}':")
        print("=" * 80)
        for r in rows:
            d = dict(r)
            for k, v in d.items():
                if k == "password_hash" and v:
                    print(f"  {k:<22}: {v[:30]}... (SHA-256 Protected)")
                else:
                    print(f"  {k:<22}: {v}")
            print("-" * 80)
    except Exception as e:
        print(f"Error querying table '{table_name}': {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    if len(sys.argv) > 1:
        show_table(sys.argv[1])
    else:
        show_summary()
