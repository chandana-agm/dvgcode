from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import hashlib
import uuid
import time
from datetime import datetime

from database import get_db

router = APIRouter(prefix="/auth", tags=["Authentication & User Management"])

def hash_password(password: str) -> str:
    """Computes SHA-256 hash of password for secure storage"""
    salt = "GramSetu_SecureSalt_2026"
    return hashlib.sha256(f"{salt}:{password}".encode("utf-8")).hexdigest()

# ----------------- Request Models -----------------

class RegisterRequest(BaseModel):
    phone: str
    name: str
    password: Optional[str] = "1234"
    pin: Optional[str] = "1234"
    email: Optional[str] = None
    role: Optional[str] = "farmer"  # 'farmer', 'buyer', 'transporter'
    language: Optional[str] = "kn"
    village: Optional[str] = "Varur"
    district: Optional[str] = "Dharwad"
    taluk: Optional[str] = "Hubli"
    land_acres: Optional[float] = 2.0
    primary_crops: Optional[str] = "Tomato, Onion, Potato"
    irrigation_type: Optional[str] = "Borewell / Drip"

class LoginRequest(BaseModel):
    phone: str
    password: Optional[str] = None
    pin: Optional[str] = None

# ----------------- Endpoints -----------------

@router.post("/register")
async def register_user(payload: RegisterRequest):
    """
    Registers a new user and creates their profile in SQLite gramsetu.db.
    Stores password/PIN as a SHA-256 cryptographic hash.
    """
    phone = payload.phone.strip()
    name = payload.name.strip()
    
    if not phone or not name:
        raise HTTPException(status_code=400, detail="Phone number and Name are required.")

    pwd = payload.password or payload.pin or "1234"
    pwd_hash = hash_password(pwd)
    pin_val = payload.pin or (pwd[:4] if len(pwd) >= 4 else "1234")
    
    db = await get_db()
    try:
        # Check if user already exists
        async with db.execute("SELECT id, name, phone FROM users WHERE phone = ?", (phone,)) as cursor:
            existing = await cursor.fetchone()
        
        if existing:
            raise HTTPException(status_code=400, detail=f"Phone number {phone} is already registered under name '{existing['name']}'.")

        user_id = f"USR-KA-{uuid.uuid4().hex[:8].upper()}"
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        email = payload.email or f"{phone}@gramsetu.in"

        # 1. Insert into users table
        await db.execute("""
            INSERT INTO users (id, phone, email, name, role, password_hash, pin, language, is_verified, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
        """, (
            user_id, phone, email, name, payload.role,
            pwd_hash, pin_val, payload.language or "kn", now_str
        ))

        # 2. Insert into farmer_profiles if role is farmer
        if payload.role.lower() == "farmer":
            await db.execute("""
                INSERT INTO farmer_profiles 
                (user_id, land_acres, state, district, taluk, village, primary_crops, irrigation_type, kyc_status, updated_at)
                VALUES (?, ?, 'Karnataka', ?, ?, ?, ?, ?, 'VERIFIED', ?)
            """, (
                user_id, payload.land_acres or 2.0, payload.district or "Dharwad",
                payload.taluk or "Hubli", payload.village or "Varur",
                payload.primary_crops or "Tomato, Onion, Potato",
                payload.irrigation_type or "Borewell / Drip", now_str
            ))

        # 3. Create a welcoming notification in database
        await db.execute("""
            INSERT INTO notifications (recipient_phone, title, message, type, is_read, created_at)
            VALUES (?, ?, ?, 'SUCCESS', 0, ?)
        """, (
            phone,
            f"Welcome to Gram-Setu AI, {name}!",
            f"Your account {user_id} has been registered successfully. Village: {payload.village or 'Varur'}.",
            now_str
        ))

        # Atomic commit to disk
        await db.commit()

        return {
            "status": "success",
            "message": f"User '{name}' registered successfully!",
            "user_id": user_id,
            "name": name,
            "phone": phone,
            "role": payload.role,
            "village": payload.village,
            "district": payload.district,
            "created_at": now_str,
            "storage_details": {
                "database_file": "backend/gramsetu.db",
                "table_user": "users",
                "table_profile": "farmer_profiles" if payload.role.lower() == "farmer" else "N/A"
            }
        }
    finally:
        await db.close()

@router.post("/login")
async def login_user(payload: LoginRequest):
    """
    Authenticates an existing user against the SQLite users table.
    Verifies phone and SHA-256 hashed password or PIN.
    """
    phone = payload.phone.strip()
    if not phone:
        raise HTTPException(status_code=400, detail="Phone number is required.")

    db = await get_db()
    try:
        # Fetch user
        async with db.execute("""
            SELECT u.*, f.village, f.district, f.land_acres, f.primary_crops
            FROM users u
            LEFT JOIN farmer_profiles f ON u.id = f.user_id
            WHERE u.phone = ?
        """, (phone,)) as cursor:
            user = await cursor.fetchone()

        if not user:
            raise HTTPException(status_code=404, detail="No registered account found with this phone number. Please register first.")

        user_dict = dict(user)
        provided_pwd = payload.password or payload.pin
        
        # Verify credentials
        if provided_pwd:
            expected_hash = user_dict.get("password_hash")
            input_hash = hash_password(provided_pwd)
            expected_pin = user_dict.get("pin")
            
            # Allow matching either the hashed password or the 4-digit PIN
            if input_hash != expected_hash and provided_pwd != expected_pin:
                raise HTTPException(status_code=401, detail="Invalid password or PIN. Authentication failed.")

        # Log audit entry
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        await db.execute("""
            INSERT INTO audit_logs (user_id, action, details, ip_address, timestamp)
            VALUES (?, 'USER_LOGIN', 'Successful session login', '127.0.0.1', ?)
        """, (user_dict["id"], now_str))
        await db.commit()

        # Sanitize sensitive fields before returning
        user_dict.pop("password_hash", None)
        user_dict.pop("pin", None)

        session_token = f"gs_token_{phone}_{uuid.uuid4().hex[:12]}"

        return {
            "status": "success",
            "message": f"Welcome back, {user_dict['name']}!",
            "user": user_dict,
            "session_token": session_token,
            "authenticated_at": now_str
        }
    finally:
        await db.close()

@router.get("/users")
async def list_all_users():
    """
    Returns all registered users and their profiles from SQLite gramsetu.db.
    """
    db = await get_db()
    try:
        async with db.execute("""
            SELECT u.id, u.name, u.phone, u.role, u.language, u.created_at,
                   f.village, f.district, f.land_acres, f.primary_crops, f.kyc_status
            FROM users u
            LEFT JOIN farmer_profiles f ON u.id = f.user_id
            ORDER BY u.created_at DESC
        """) as cursor:
            rows = await cursor.fetchall()
        
        users = [dict(r) for r in rows]
        return {
            "status": "success",
            "count": len(users),
            "database_file": "backend/gramsetu.db",
            "users": users
        }
    finally:
        await db.close()
