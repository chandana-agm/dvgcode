from fastapi import APIRouter, File, UploadFile, HTTPException, Query, Body
from pydantic import BaseModel
from typing import Optional, List
from PIL import Image
import io
import os
import uuid
import datetime
import aiofiles

from ml_pipeline import analyze_crop_image, SUPPORTED_VEGETABLES
from database import get_db

router = APIRouter(prefix="/drishti", tags=["Drishti-Setu"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "scans")
os.makedirs(UPLOAD_DIR, exist_ok=True)

class FeedbackRequest(BaseModel):
    scan_id: str
    farmer_phone: Optional[str] = "9880123456"
    reported_vegetable: str
    reported_grade: str
    notes: Optional[str] = None

@router.get("/vegetables")
async def list_supported_vegetables():
    """List all 10 supported vegetables and grading parameters"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM vegetable_types ORDER BY name_en ASC")
        rows = await cursor.fetchall()
        veggies = [dict(r) for r in rows]
        return {
            "status": "success",
            "vegetables": veggies,
            "count": len(veggies)
        }
    finally:
        await db.close()

@router.post("/grade")
async def grade_crop(
    file: UploadFile = File(...),
    farmer_id: Optional[str] = Query(default=None),
    farmer_phone: Optional[str] = Query(default=None)
):
    """
    Two-Stage Multi-Vegetable Quality Intelligence API:
    Stage 1: Identifies vegetable across 10 supported crops.
    Stage 2: Analyzes surface integrity, necrotic lesions, and decay.
    """
    if file.content_type and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a JPEG or PNG image.")

    image_bytes = await file.read()
    try:
        image = Image.open(io.BytesIO(image_bytes))
    except Exception as e:
        raise HTTPException(status_code=400, detail="Corrupted image file. Unable to decode.")

    # Run Two-Stage ML Analysis
    result = analyze_crop_image(image)

    # Save scan record to local server and DB
    scan_id = f"SCAN-{uuid.uuid4().hex[:8].upper()}"
    filename = f"{scan_id}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    try:
        async with aiofiles.open(file_path, "wb") as f:
            await f.write(image_bytes)
        image_url = f"/drishti/image/{filename}"
    except Exception:
        image_url = None

    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # Persist in crop_scans table
    db = await get_db()
    try:
        await db.execute("""
            INSERT INTO crop_scans
            (id, farmer_id, farmer_phone, vegetable, grade, confidence, freshness_pct, detected_defects, recommendation, storage_tip, selling_urgency, image_url, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            scan_id,
            farmer_id or "GUEST-FARMER",
            farmer_phone or "9880123456",
            result["vegetable"],
            result["grade"],
            result["confidence"],
            result["freshness_pct"],
            ", ".join(result["defects"]),
            result["grade_label"],
            result["storage_tip"],
            result["selling_urgency"],
            image_url,
            now_str
        ))
        await db.commit()
    finally:
        await db.close()

    # Map counts for UI backwards-compatibility
    freshness = result["freshness_pct"]
    if freshness >= 80:
        fresh_count, rotten_count = 10, 0
    elif freshness >= 50:
        fresh_count, rotten_count = 7, 3
    else:
        fresh_count, rotten_count = 2, 8

    return {
        "scan_id": scan_id,
        "crop": result["vegetable"],
        "vegetable": result["vegetable"],
        "vegetable_confidence": result["vegetable_confidence"],
        "grade": result["grade"],
        "grade_label": result["grade_label"],
        "quality": result["quality"],
        "confidence": result["confidence"],
        "freshness_pct": result["freshness_pct"],
        "defects": result["defects"],
        "storage_tip": result["storage_tip"],
        "selling_urgency": result["selling_urgency"],
        "uncertainty_warning": result["uncertainty_warning"],
        "counts": {
            "fresh": fresh_count,
            "rotten": rotten_count
        },
        "image_url": image_url,
        "timestamp": now_str
    }

@router.post("/feedback")
async def submit_scan_feedback(payload: FeedbackRequest):
    """
    Store farmer feedback/dispute on an incorrect AI prediction.
    Used for dataset curation without unverified auto-labeling.
    """
    db = await get_db()
    feedback_id = f"FB-{uuid.uuid4().hex[:8].upper()}"
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    try:
        await db.execute("""
            INSERT INTO crop_feedback
            (id, scan_id, farmer_phone, reported_vegetable, reported_grade, notes, verified_by_expert, created_at)
            VALUES (?, ?, ?, ?, ?, ?, 0, ?)
        """, (
            feedback_id,
            payload.scan_id,
            payload.farmer_phone,
            payload.reported_vegetable,
            payload.reported_grade,
            payload.notes or "",
            now_str
        ))
        await db.commit()
        return {
            "status": "success",
            "feedback_id": feedback_id,
            "message": "ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಅಭಿಪ್ರಾಯವನ್ನು ತಜ್ಞರ ಪರಿಶೀಲನೆಗಾಗಿ ದಾಖಲಿಸಲಾಗಿದೆ. (Thank you! Your feedback has been recorded for expert review.)"
        }
    finally:
        await db.close()

@router.get("/history")
async def get_scan_history(farmer_phone: Optional[str] = Query(default=None), limit: int = 20):
    """Retrieve farmer's recent crop scans"""
    farmer_phone = farmer_phone.default if hasattr(farmer_phone, 'default') else farmer_phone
    db = await get_db()
    try:
        if farmer_phone:
            cursor = await db.execute("""
                SELECT * FROM crop_scans 
                WHERE farmer_phone = ? 
                ORDER BY timestamp DESC LIMIT ?
            """, (farmer_phone, limit))
        else:
            cursor = await db.execute("""
                SELECT * FROM crop_scans 
                ORDER BY timestamp DESC LIMIT ?
            """, (limit,))
        rows = await cursor.fetchall()
        return {"status": "success", "scans": [dict(r) for r in rows]}
    finally:
        await db.close()
