import sqlite3
c = sqlite3.connect('backend/gramsetu.db')
for t in ['storage_owners', 'drivers', 'stored_inventory']:
    print(f'=== {t} ===')
    row = c.execute(f"SELECT sql FROM sqlite_master WHERE name='{t}'").fetchone()
    print(row[0] if row else "NOT FOUND")
