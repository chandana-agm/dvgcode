import urllib.request
import json

endpoints = [
    '/',
    '/health',
    '/harvest-rescue/crops',
    '/storage/facilities',
    '/transport/vehicles',
    '/sarkar/schemes/all',
    '/auth/users'
]

print("=== PROBING RUNNING BACKEND SERVER (http://127.0.0.1:8000) ===")
for ep in endpoints:
    url = f"http://127.0.0.1:8000{ep}"
    try:
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req, timeout=3.0) as resp:
            status = resp.status
            body = json.loads(resp.read().decode('utf-8'))
            stat_val = body.get("status", "ok")
            print(f"  [200 OK] {ep:<25} -> status: {stat_val}")
    except Exception as e:
        print(f"  [FAIL]   {ep:<25} -> {e}")
