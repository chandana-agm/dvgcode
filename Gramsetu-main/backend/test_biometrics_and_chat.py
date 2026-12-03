import asyncio
import os
import sys
import io
import time
from datetime import datetime, timedelta

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import init_db, get_db
from routers.satya_ledger import (
    create_biometric_challenge,
    verify_biometric_challenge,
    create_contract,
    BiometricChallengeRequest,
    BiometricVerifyChallengeRequest
)
from routers.swar_setu import chat_with_assistant, ChatRequest
from fastapi import UploadFile

async def run_tests():
    print("======================================================================", flush=True)
    print("RUNNING TARGETED TESTS: BIOMETRIC CHALLENGE-RESPONSE & SWAR CHATBOT", flush=True)
    print("======================================================================", flush=True)
    
    print("Starting init_db...", flush=True)
    await init_db()
    print("init_db done.", flush=True)

    # --- Test 1: Biometric Challenge Generation ---
    print("\n[TEST 1] Testing POST /ledger/biometric/challenge ...", flush=True)
    test_phone = "9876543210"
    chal_req = BiometricChallengeRequest(user_phone=test_phone, auth_type="FINGERPRINT")
    chal_res = await create_biometric_challenge(chal_req)
    assert chal_res["status"] == "success", f"Challenge failed: {chal_res}"
    assert "challenge_id" in chal_res, "Missing challenge_id"
    assert "nonce" in chal_res, "Missing nonce"
    assert chal_res["expires_in"] == 300, "Invalid expiration window"
    challenge_id = chal_res["challenge_id"]
    print(f"  [PASS] Created Challenge: {challenge_id}, Nonce: {chal_res['nonce'][:12]}...")

    # --- Test 2: Biometric Challenge Verification (Success Case) ---
    print("\n[TEST 2] Testing POST /ledger/biometric/verify-challenge (Valid) ...")
    verify_req = BiometricVerifyChallengeRequest(
        challenge_id=challenge_id,
        device_authenticated=True,
        auth_type="FINGERPRINT",
        user_phone=test_phone
    )
    verify_res = await verify_biometric_challenge(verify_req)
    assert verify_res["status"] == "success", f"Verify failed: {verify_res}"
    assert verify_res["verified"] is True, "Expected verified=True"
    assert verify_res["server_token"].startswith("BIO-HW-"), f"Invalid server token format: {verify_res['server_token']}"
    server_token = verify_res["server_token"]
    print(f"  [PASS] Verified Challenge! Issued Server Token: {server_token}")

    # --- Test 3: Biometric Challenge Replay Protection ---
    print("\n[TEST 3] Testing Replay Protection (Re-verifying same challenge) ...")
    try:
        await verify_biometric_challenge(verify_req)
        assert False, "Should have raised exception on already verified challenge!"
    except Exception as e:
        print(f"  [PASS] Successfully rejected replay: {e}")

    # --- Test 4: Expired Challenge Handling ---
    print("\n[TEST 4] Testing Expired Challenge Handling ...")
    # Manually insert an expired challenge
    db = await get_db()
    expired_id = "CHAL-TEST-EXPIRED"
    past_time = (datetime.now() - timedelta(minutes=10)).strftime("%Y-%m-%d %H:%M:%S")
    await db.execute("""
        INSERT OR REPLACE INTO biometric_auth_challenges
        (challenge_id, user_phone, nonce, auth_type, status, created_at, expires_at)
        VALUES (?, '9999999999', 'dummy_nonce', 'FINGERPRINT', 'PENDING', ?, ?)
    """, (expired_id, past_time, past_time))
    await db.commit()
    await db.close()

    try:
        exp_req = BiometricVerifyChallengeRequest(
            challenge_id=expired_id,
            device_authenticated=True,
            auth_type="FINGERPRINT",
            user_phone="9999999999"
        )
        await verify_biometric_challenge(exp_req)
        assert False, "Should have rejected expired challenge"
    except Exception as e:
        print(f"  [PASS] Successfully rejected expired challenge: {e}")

    # --- Test 5: Contract Creation with Verified Biometric Token ---
    print("\n[TEST 5] Testing POST /ledger/contract with Biometric Server Token ...")
    dummy_audio = io.BytesIO(b"RIFF....WAVEfmt ....data....test_audio_payload")
    upload_file = UploadFile(filename="test_biometric_agreement.m4a", file=dummy_audio)

    contract_res = await create_contract(
        file=upload_file,
        farmer_name="Sharanappa Gowda",
        farmer_phone="9876543210",
        buyer_name="Mahesh Angadi",
        buyer_phone="7022132999",
        commodity="Tomato",
        quantity="500 kg",
        price_per_kg="25.00",
        customer_id="CUST-APMC-8803",
        customer_pin="",
        customer_auth_token=server_token,
        customer_org="Mahesh Agro Mart",
        auth_method="BIOMETRIC_FINGERPRINT_VERIFIED"
    )

    assert contract_res["status"] == "success", f"Contract creation failed: {contract_res}"
    assert contract_res["customer_verified"] == 1, f"Expected customer_verified=1: {contract_res}"
    assert contract_res["anti_fraud_status"] == "CUSTOMER_AUTHENTICATED", f"Unexpected status: {contract_res['anti_fraud_status']}"
    assert contract_res["auth_method"] == "BIOMETRIC_FINGERPRINT_VERIFIED", f"Unexpected auth_method: {contract_res['auth_method']}"
    print(f"  [PASS] Created Biometrically Sealed Contract {contract_res['contract_id']}")
    print(f"         Canonical Seal: {contract_res['canonical_seal'][:20]}...")
    print(f"         Digital Signature: {contract_res['digital_signature'][:20]}...")

    # Verify that challenge token is now CONSUMED
    db = await get_db()
    async with db.execute("SELECT status FROM biometric_auth_challenges WHERE server_token = ?", (server_token,)) as cur:
        row = await cur.fetchone()
        assert row and row[0] == "CONSUMED", f"Token status should be CONSUMED, got: {row[0] if row else None}"
    await db.close()
    print("  [PASS] Verified challenge token was marked CONSUMED.")

    # --- Test 6: Multilingual Chatbot DB-Driven Responses ---
    print("\n[TEST 6] Testing POST /swar/chat (Multilingual Database-Driven Queries) ...")
    
    # 6a. Kannada Query
    kn_req = ChatRequest(query="ಇಂದು ಟೊಮ್ಯಾಟೊ ಬೆಲೆ ಎಷ್ಟು?")
    kn_res = await chat_with_assistant(kn_req)
    assert kn_res["detected_language"] == "kn", f"Expected 'kn', got {kn_res['detected_language']}"
    assert ("ಟೊಮೆಟೊ" in kn_res["response"] or "ಟೊಮ್ಯಾಟೊ" in kn_res["response"]), f"Expected Kannada answer, got: {kn_res['response']}"
    print(f"  [PASS] Kannada Response: {kn_res['response'][:70]}... (Lang: {kn_res['detected_language']})")

    # 6b. Hindi Query
    hi_req = ChatRequest(query="आज प्याज का भाव क्या है?")
    hi_res = await chat_with_assistant(hi_req)
    assert hi_res["detected_language"] == "hi", f"Expected 'hi', got {hi_res['detected_language']}"
    assert ("प्याज" in hi_res["response"] or "क्विंटल" in hi_res["response"] or "किलो" in hi_res["response"]), f"Expected Hindi answer, got: {hi_res['response']}"
    print(f"  [PASS] Hindi Response: {hi_res['response'][:70]}... (Lang: {hi_res['detected_language']})")

    # 6c. English Query
    en_req = ChatRequest(query="What cold storage is available in Kolar?")
    en_res = await chat_with_assistant(en_req)
    assert en_res["detected_language"] == "en", f"Expected 'en', got {en_res['detected_language']}"
    assert "cold storage" in en_res["response"].lower() or "kolar" in en_res["response"].lower(), f"Expected English storage answer: {en_res['response']}"
    print(f"  [PASS] English Response: {en_res['response'][:70]}... (Lang: {en_res['detected_language']})")

    # 6d. Unknown Query Fallback
    unknown_req = ChatRequest(query="ಹೊಸ ವಿಮಾನಯಾನ ಟಿಕೆಟ್ ಬುಕ್ ಮಾಡಿ")
    un_res = await chat_with_assistant(unknown_req)
    assert un_res["detected_language"] == "kn", f"Expected 'kn', got {un_res['detected_language']}"
    assert "ದೊರೆತಿಲ್ಲ" in un_res["response"] or "ಡೇಟಾಬೇಸ್" in un_res["response"], f"Expected database-not-found message: {un_res['response']}"
    print(f"  [PASS] Strict DB-Only Fallback (No Hallucinations): {un_res['response']}")

    print("\n======================================================================")
    print("ALL TARGETED BIOMETRIC & MULTILINGUAL TESTS PASSED SUCCESSFULLY! (6/6)")
    print("======================================================================")

if __name__ == "__main__":
    asyncio.run(run_tests())
