import sqlite3
import os

db_path = os.path.abspath('backend/gramsetu.db')
print(f"Database File: {db_path}")
print(f"File Size: {os.path.getsize(db_path)} bytes")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;")
tables = [r[0] for r in cursor.fetchall() if not r[0].startswith('sqlite_')]

print(f"\nTotal Tables: {len(tables)}\n")
for t in tables:
    cursor.execute(f"SELECT COUNT(*) FROM {t}")
    cnt = cursor.fetchone()[0]
    print(f"  {t:<30}: {cnt} rows")

print("\n--- Recent 3 Harvest Lots ---")
try:
    cursor.execute("SELECT id, farmer_name, crop, weight_kg, village, expected_price_per_unit, status, created_at FROM harvest_lots ORDER BY created_at DESC LIMIT 3")
    rows = cursor.fetchall()
    for r in rows:
        print(f"  Lot: {r[0]} | Farmer: {r[1]} | Crop: {r[2]} ({r[3]} kg) | Village: {r[4]} | Price: Rs.{r[5]} | Status: {r[6]} | Created: {r[7]}")
except Exception as e:
    print("  Error querying harvest_lots:", e)

print("\n--- Recent 3 Contracts / Agreements ---")
try:
    cursor.execute("SELECT id, farmer, buyer, commodity, agreed_price, sha256_hash, timestamp FROM contracts ORDER BY timestamp DESC LIMIT 3")
    rows = cursor.fetchall()
    for r in rows:
        print(f"  Contract: {r[0]} | Farmer: {r[1]} | Buyer: {r[2]} | Crop: {r[3]} @ Rs.{r[4]} | SHA256: {r[5][:16]}... | Time: {r[6]}")
except Exception as e:
    print("  Error querying contracts:", e)

conn.close()
