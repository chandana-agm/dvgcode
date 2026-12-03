import requests
import io
import os

BASE_URL = "http://127.0.0.1:8000"

def test_sarkar_setu():
    print("--- TESTING SARKAR SETU DOCUMENT VAULT & SCHEMES ---")
    
    # 1. Test Schemes Filter
    r = requests.get(f"{BASE_URL}/sarkar/schemes?district=Dharwad&crop=tomato&land=3.5")
    assert r.status_code == 200, f"Schemes failed: {r.status_code}"
    data = r.json()
    print(f"Schemes matched: {data['total_schemes']}, benefit: {data['estimated_total_benefit']}")
    assert data['total_schemes'] > 0
    assert "external_reference" in data

    # 2. Test Document Upload (JPG image)
    fake_img = io.BytesIO(b"RIFF\x00\x00\x00\x00WEBPVP8 ... fake bytes")
    files = {"file": ("aadhaar_test.jpg", fake_img, "image/jpeg")}
    data = {"user_id": "test_farmer_99", "doc_type": "aadhaar"}
    
    upload_res = requests.post(f"{BASE_URL}/sarkar/upload-doc", files=files, data=data)
    print("Upload Response:", upload_res.status_code, upload_res.text)
    assert upload_res.status_code == 200
    res_json = upload_res.json()
    assert res_json["status"] == "success"
    doc_id = res_json["doc_id"]
    print("Uploaded doc_id:", doc_id)

    # 3. Test List Documents
    list_res = requests.get(f"{BASE_URL}/sarkar/documents/test_farmer_99")
    assert list_res.status_code == 200
    docs = list_res.json()["documents"]
    print(f"Found {len(docs)} documents for test farmer")
    assert len(docs) >= 1

    # 4. Test View Document
    view_res = requests.get(f"{BASE_URL}/sarkar/view-doc?doc_id={doc_id}&user_id=test_farmer_99")
    assert view_res.status_code == 200
    print("View doc retrieved bytes successfully:", len(view_res.content))

    # 5. Test Delete Document
    del_res = requests.delete(f"{BASE_URL}/sarkar/documents/{doc_id}?user_id=test_farmer_99")
    assert del_res.status_code == 200
    print("Deleted document successfully:", del_res.json()["message"])

    print("\nALL SARKAR SETU TESTS PASSED CLEANLY! ✅")

if __name__ == "__main__":
    test_sarkar_setu()
