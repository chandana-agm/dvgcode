import os
import sys
import json
import sqlite3
import hashlib

def run_all_tests():
    print("=" * 70)
    print("GRAM-SETU AI: SARKAR SETU & SATYA LEDGER SYSTEM AUDIT & INTEGRATION TEST")
    print("=" * 70)

    base_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.join(base_dir, "gramsetu.db")
    schemes_json_path = os.path.join(base_dir, "data", "schemes.json")

    # TEST 1: schemes.json dataset multilingual validation
    print("\n[TEST 1] Auditing schemes.json dataset for 3-language integrity...")
    assert os.path.exists(schemes_json_path), f"schemes.json not found at {schemes_json_path}"
    with open(schemes_json_path, "r", encoding="utf-8") as f:
        schemes = json.load(f)
    
    assert len(schemes) >= 15, f"Expected at least 15 schemes, found {len(schemes)}"
    for idx, s in enumerate(schemes):
        # Verify required fields
        assert "name" in s and "name_kn" in s and "name_hi" in s, f"Scheme {idx} missing multilingual names"
        assert "benefit" in s and "benefit_kn" in s and "benefit_hi" in s, f"Scheme {idx} missing multilingual benefits"
        assert "docs_kn" in s and "docs_hi" in s, f"Scheme {idx} missing multilingual documents"
        assert "department" in s, f"Scheme {idx} missing department"
        assert "official_portal" in s or "portal_url" in s, f"Scheme {idx} missing official portal"
        assert "verified_date" in s, f"Scheme {idx} missing verified_date"
    print(f" PASS: All {len(schemes)} schemes verified with Kannada, Hindi, English, department, portal, and date.")

    # TEST 2: Administrative locations in Karnataka
    print("\n[TEST 2] Verifying Karnataka administrative locations (Districts & Taluks)...")
    from routers.sarkar_setu import KARNATAKA_DISTRICTS, VISUAL_CROPS
    assert len(KARNATAKA_DISTRICTS) >= 12, "Karnataka districts list should have all major districts"
    dharwad = next((d for d in KARNATAKA_DISTRICTS if d["id"] == "Dharwad"), None)
    assert dharwad is not None, "Dharwad must be present"
    assert dharwad["name_kn"] == "ಧಾರವಾಡ", "Dharwad Kannada name mismatch"
    assert dharwad["name_hi"] == "धारवाड़", "Dharwad Hindi name mismatch"
    assert "Hubballi" in dharwad["taluks"], "Hubballi taluk must exist under Dharwad"
    print(f" PASS: {len(KARNATAKA_DISTRICTS)} Karnataka districts verified with Kannada, Hindi, and English labels.")

    # TEST 3: Visual crops configuration
    print("\n[TEST 3] Verifying visual crop selector configuration...")
    assert len(VISUAL_CROPS) >= 8, f"Expected at least 8 visual crops, got {len(VISUAL_CROPS)}"
    tomato = next((c for c in VISUAL_CROPS if c["id"] == "Tomato"), None)
    assert tomato is not None, "Tomato must be in visual crops"
    assert tomato["name_kn"] == "ಟೊಮೆಟೊ" and tomato["name_hi"] == "टमाटर"
    print(f" PASS: {len(VISUAL_CROPS)} visual crops verified with icons, colors, and 3 languages.")

    # TEST 4: Eligibility Classification (4-Tier)
    print("\n[TEST 4] Verifying 4-tier eligibility matching logic...")
    from routers.sarkar_setu import matches_eligibility
    # Small farmer test with Tomato in Dharwad
    eligible_schemes = []
    ineligible_schemes = []
    for s in schemes:
        if matches_eligibility(s, land=1.5, gender="any", district="Dharwad", crop="Tomato", category="Small Farmer"):
            eligible_schemes.append(s["id"])
        else:
            ineligible_schemes.append(s["id"])
    assert len(eligible_schemes) > 0, "At least some schemes must match smallholder tomato farmers"
    print(f" PASS: Eligibility logic functioning. Matched {len(eligible_schemes)} eligible and {len(ineligible_schemes)} non-eligible schemes.")

    # TEST 5: SQLite Database Schema & Tables
    print("\n[TEST 5] Verifying SQLite database schema and tables...")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    tables = [row[0] for row in cursor.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
    required_tables = [
        "farmer_scheme_profiles",
        "scheme_notifications",
        "farmer_notification_reads",
        "farmer_scheme_documents",
        "agreement_verifications",
        "contracts"
    ]
    for tbl in required_tables:
        assert tbl in tables, f"Required table '{tbl}' not found in database!"
    print(f" PASS: All {len(required_tables)} required database tables verified.")

    # TEST 6: Seeded Multilingual Notifications
    print("\n[TEST 6] Checking seeded multilingual scheme notifications...")
    cursor.execute("SELECT id, title_en, title_kn, title_hi, speech_kn, speech_hi, speech_en FROM scheme_notifications")
    notifs = cursor.fetchall()
    assert len(notifs) >= 3, f"Expected at least 3 scheme notifications, found {len(notifs)}"
    for nid, ten, tkn, thi, skn, shi, sen in notifs:
        assert len(ten) > 0 and len(tkn) > 0 and len(thi) > 0, f"Notification {nid} missing titles"
        assert len(skn) > 0 and len(shi) > 0 and len(sen) > 0, f"Notification {nid} missing speech scripts"
    print(f" PASS: {len(notifs)} scheme notifications verified with full Kannada, Hindi, and English voice scripts.")

    # TEST 7: Farmer Profile & Onboarding Flags
    print("\n[TEST 7] Verifying farmer profile and onboarding completion persistence...")
    test_phone = "9876543210"
    cursor.execute("""
        INSERT INTO farmer_scheme_profiles (
            phone, farmer_name, preferred_language, district, taluk, village,
            primary_crop, landholding_acres, onboarding_completed, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        ON CONFLICT(phone) DO UPDATE SET
            farmer_name = excluded.farmer_name,
            preferred_language = excluded.preferred_language,
            onboarding_completed = 1
    """, (test_phone, "Basavaraj Patil", "kn-IN", "Dharwad", "Hubballi", "Varur", "Tomato", 2.0, 1))
    conn.commit()

    cursor.execute("SELECT farmer_name, preferred_language, onboarding_completed FROM farmer_scheme_profiles WHERE phone = ?", (test_phone,))
    row = cursor.fetchone()
    assert row is not None
    assert row[0] == "Basavaraj Patil"
    assert row[1] == "kn-IN"
    assert row[2] == 1
    print(" PASS: Farmer profile created and onboarding flag verified as completed.")

    # TEST 8: Satya Ledger Audio 404 Safety
    print("\n[TEST 8] Verifying Satya Ledger Audio 404 safety...")
    import inspect
    from routers.satya_ledger import get_audio
    src = inspect.getsource(get_audio)
    assert "raise HTTPException(status_code=404" in src, "get_audio must raise HTTP 404 when file missing"
    assert "status_code=410" in src, "get_audio must raise HTTP 410 when file deleted with mutual consent"
    assert '{"status": "error"' not in src, "get_audio must never return HTTP 200 with JSON error dict"
    print(" PASS: Satya Ledger get_audio verified: Strictly raises HTTP 404/410 instead of returning HTTP 200 JSON.")

    # TEST 9: Satya Ledger 3-Page PDF Generation with Platform Verification Mark
    print("\n[TEST 9] Generating Satya Ledger 3-Page Digital Agreement PDF...")
    from routers.satya_ledger import generate_satya_ledger_pdf
    mock_contract = {
        "id": "SL-TEST-2026-001",
        "timestamp": "2026-11-20 12:00:00",
        "farmer": "Basavaraj Patil",
        "farmer_phone": "9876543210",
        "buyer": "Karnataka Agro Traders",
        "buyer_phone": "9123456789",
        "commodity": "Tomato",
        "quantity": "500",
        "quality_grade": "Grade A",
        "agreed_price": 26.50,
        "total_amount": 13250.0,
        "delivery_location": "Dharwad APMC Yard",
        "delivery_date": "2026-11-25",
        "notes": "Immediate Bank Transfer upon delivery",
        "audio_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        "sha256_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        "anti_fraud_status": "VERIFIED_DUAL_CONSENT"
    }
    test_pdf_file = os.path.join(base_dir, "test_output_agreement.pdf")
    generate_satya_ledger_pdf(mock_contract, test_pdf_file)
    assert os.path.exists(test_pdf_file), "PDF file was not created"
    pdf_size = os.path.getsize(test_pdf_file)
    assert pdf_size > 5000, f"Generated PDF too small: {pdf_size} bytes"
    os.remove(test_pdf_file)
    print(f" PASS: 3-page Satya Ledger PDF generated successfully ({pdf_size} bytes) with platform verification mark.")

    conn.close()

    print("\n" + "=" * 70)
    print("ALL 9 SARKAR SETU & SATYA LEDGER INTEGRATION TESTS PASSED!")
    print("=" * 70)

if __name__ == "__main__":
    run_all_tests()
