from fastapi import APIRouter, HTTPException, Query, Body
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
import uuid
import random
import re
import hashlib
import math
from database import get_db

router = APIRouter(prefix="/transport", tags=["Transport-Connect"])

# ----------------- Helper: Distance & ETA Calculation -----------------
def calculate_haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates great-circle distance between two GPS coordinates in km"""
    R = 6371.0 # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2.0)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2.0)**2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(R * c, 2)

KARNATAKA_DISTRICT_COORDS = {
    "dharwad": (15.4589, 75.0078),
    "hubli": (15.3647, 75.1240),
    "belagavi": (15.8497, 74.4977),
    "bengaluru": (12.9716, 77.5946),
    "kolar": (13.1367, 78.1291),
    "mysuru": (12.2958, 76.6394),
    "haveri": (14.7966, 75.4042),
    "gadag": (15.4287, 75.6268),
    "shimoga": (13.9299, 75.5681)
}

# ----------------- Request Models -----------------

class RegisterVehicleRequest(BaseModel):
    vehicle_number: str
    vehicle_type: str = "Tata Ace (1.5T)"
    category: Optional[str] = "Mini Truck"
    model: Optional[str] = "Tata Ace Gold 2023"
    body_type: Optional[str] = "Tarpaulin Covered"
    is_refrigerated: Optional[bool] = False
    carrying_capacity_tons: float
    base_fare: float = 350.0
    per_km_rate: float = 18.0
    loading_charge: Optional[float] = 150.0
    unloading_charge: Optional[float] = 150.0
    min_trip_charge: Optional[float] = 500.0
    toll_charges_included: Optional[bool] = False
    service_districts: str = "Dharwad, Hubli, Belagavi, Haveri"
    operating_corridor: Optional[str] = "North Karnataka APMC Corridors"
    provider_name: str
    phone: str
    rc_number: Optional[str] = "KA25-REG-8821"
    insurance_policy: Optional[str] = "POL-ICICI-LOMB-9901"
    fitness_valid_until: Optional[str] = "2027-12-31"

class VerifyVehicleRequest(BaseModel):
    is_verified: bool
    remarks: Optional[str] = None

class RegisterDriverRequest(BaseModel):
    provider_id: Optional[str] = None
    name: str
    phone: str
    license_number: str
    license_expiry: Optional[str] = "2030-12-31"
    experience_years: Optional[int] = 5
    assigned_vehicle_id: Optional[str] = None
    emergency_contact: Optional[str] = "9880199000"

class VerifyDriverRequest(BaseModel):
    is_verified: bool
    remarks: Optional[str] = None

class TransportQuoteRequest(BaseModel):
    vehicle_id: str
    distance_km: float
    weight_tons: float
    include_labor: Optional[bool] = True

class CreateTransportBookingRequest(BaseModel):
    vehicle_id: str
    farmer_name: str
    farmer_phone: str
    crop: str
    weight_tons: float
    pickup_address: str
    drop_address: str
    distance_km: float
    scheduled_date: str
    harvest_lot_id: Optional[str] = None
    receiver_name: Optional[str] = "APMC Mandi Commission Agent"
    receiver_phone: Optional[str] = "9880123456"
    special_instructions: Optional[str] = "Handle crates carefully; perishables."
    notes: Optional[str] = None

class UpdateTripStatusRequest(BaseModel):
    status: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    notes: Optional[str] = None

class VerifyOtpRequest(BaseModel):
    booking_id: str
    otp_type: str  # 'pickup' or 'delivery'
    otp_code: str

class RecordLocationRequest(BaseModel):
    latitude: float
    longitude: float
    speed_kmh: Optional[float] = 45.0
    battery_level: Optional[int] = 92
    heading: Optional[float] = 180.0
    odometer_km: Optional[float] = 12450.0
    milestone: Optional[str] = "In Transit on State Highway"

class SubmitDeliveryProofRequest(BaseModel):
    actual_weight_tons: float
    weighbridge_slip_number: Optional[str] = "WB-KA-2026-991"
    receiver_name: str
    receiver_phone: str
    signature_url: Optional[str] = "https://gramsetu.in/signatures/proof_sig.png"
    photo_url: Optional[str] = "https://gramsetu.in/photos/weighment_slip.jpg"
    discrepancy_notes: Optional[str] = "Zero transit damage. Standard weighment recorded."

class CreatePoolGroupRequest(BaseModel):
    creator_name: str
    creator_phone: str
    village: str
    destination_mandi: str
    scheduled_date: str
    vehicle_type: Optional[str] = "Tata Ace (1.5T)"
    initial_lot_id: Optional[str] = None


# ----------------- Vehicle & Driver Management -----------------

@router.get("/vehicles")
async def list_vehicles(
    district: Optional[str] = Query(default=None),
    vehicle_type: Optional[str] = Query(default=None),
    verified_only: Optional[bool] = Query(default=False)
):
    """Search available farm produce transport vehicles across Karnataka"""
    district = district.default if hasattr(district, 'default') else district
    vehicle_type = vehicle_type.default if hasattr(vehicle_type, 'default') else vehicle_type

    db = await get_db()
    try:
        query = "SELECT * FROM transport_vehicles WHERE is_available = 1"
        params = []

        if district and district.lower() != "all":
            query += " AND (LOWER(service_districts) LIKE LOWER(?) OR LOWER(operating_corridor) LIKE LOWER(?))"
            params.extend([f"%{district.strip()}%", f"%{district.strip()}%"])

        if vehicle_type and vehicle_type.lower() != "all":
            query += " AND LOWER(vehicle_type) LIKE LOWER(?)"
            params.append(f"%{vehicle_type.strip()}%")

        if verified_only:
            query += " AND is_verified = 1"

        query += " ORDER BY is_verified DESC, rating DESC"

        cursor = await db.execute(query, tuple(params))
        rows = await cursor.fetchall()
        vehicles = [dict(r) for r in rows]

        return {
            "status": "success",
            "count": len(vehicles),
            "vehicles": vehicles
        }
    finally:
        await db.close()

@router.post("/vehicles/register")
async def register_vehicle(payload: RegisterVehicleRequest):
    """Register a new agricultural transit vehicle"""
    db = await get_db()
    try:
        veh_id = f"TR-{payload.vehicle_number.replace('-', '')[:6].upper()}-{uuid.uuid4().hex[:4].upper()}"
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        c_prov = await db.execute("SELECT id FROM transport_providers WHERE phone = ?", (payload.phone,))
        prov_row = await c_prov.fetchone()
        if prov_row:
            provider_id = prov_row["id"]
        else:
            provider_id = f"PROV-{uuid.uuid4().hex[:6].upper()}"
            await db.execute("""
                INSERT INTO transport_providers (id, agency_name, name, phone, district, is_verified, created_at)
                VALUES (?, ?, ?, ?, 'Dharwad', 0, ?)
            """, (provider_id, payload.provider_name, payload.provider_name, payload.phone, now_str))

        await db.execute("""
            INSERT INTO transport_vehicles (
                id, provider_id, vehicle_number, vehicle_type, category, model, body_type,
                is_refrigerated, carrying_capacity_tons, base_fare, per_km_rate, loading_charge,
                unloading_charge, min_trip_charge, toll_charges_included, rc_number, insurance_policy,
                fitness_valid_until, service_districts, operating_corridor, provider_name, phone,
                rating, is_available, is_verified, created_at
            ) VALUES (
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                4.8, 1, 0, ?
            )
        """, (
            veh_id, provider_id, payload.vehicle_number, payload.vehicle_type, payload.category, payload.model, payload.body_type,
            1 if payload.is_refrigerated else 0, payload.carrying_capacity_tons, payload.base_fare, payload.per_km_rate,
            payload.loading_charge or 150.0, payload.unloading_charge or 150.0, payload.min_trip_charge or 500.0,
            1 if payload.toll_charges_included else 0, payload.rc_number, payload.insurance_policy,
            payload.fitness_valid_until, payload.service_districts, payload.operating_corridor,
            payload.provider_name, payload.phone, now_str
        ))

        await db.commit()

        return {
            "status": "success",
            "message": "Vehicle registered successfully! Awaiting verification.",
            "vehicle_id": veh_id,
            "provider_id": provider_id,
            "vehicle_number": payload.vehicle_number
        }
    finally:
        await db.close()

@router.put("/vehicles/{vehicle_id}/verify")
async def verify_vehicle(vehicle_id: str, payload: VerifyVehicleRequest):
    """Admin endpoint to approve or reject vehicle registration"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM transport_vehicles WHERE id = ?", (vehicle_id,))
        veh = await cursor.fetchone()
        if not veh:
            raise HTTPException(status_code=404, detail="Vehicle not found")

        is_v = 1 if payload.is_verified else 0
        await db.execute("UPDATE transport_vehicles SET is_verified = ? WHERE id = ?", (is_v, vehicle_id))
        await db.commit()

        return {
            "status": "success",
            "vehicle_id": vehicle_id,
            "is_verified": bool(is_v),
            "message": f"Vehicle {veh['vehicle_number']} verification set to {payload.is_verified}."
        }
    finally:
        await db.close()

@router.post("/drivers/register")
async def register_driver(payload: RegisterDriverRequest):
    """Register a driver profile with commercial license"""
    db = await get_db()
    try:
        driver_id = f"DRV-{uuid.uuid4().hex[:6].upper()}"
        prov_id = payload.provider_id or "PROV-DEFAULT"
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        await db.execute("""
            INSERT INTO drivers (
                id, provider_id, name, phone, license_number, license_expiry,
                experience_years, assigned_vehicle_id, emergency_contact, is_verified, rating, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 4.9, ?)
        """, (
            driver_id, prov_id, payload.name, payload.phone, payload.license_number,
            payload.license_expiry, payload.experience_years, payload.assigned_vehicle_id,
            payload.emergency_contact, now_str
        ))

        if payload.assigned_vehicle_id:
            await db.execute("UPDATE transport_vehicles SET driver_id = ? WHERE id = ?", (driver_id, payload.assigned_vehicle_id))

        await db.commit()

        return {
            "status": "success",
            "message": "Driver registered successfully. Pending verification.",
            "driver_id": driver_id,
            "driver_name": payload.name
        }
    finally:
        await db.close()

@router.put("/drivers/{driver_id}/verify")
async def verify_driver(driver_id: str, payload: VerifyDriverRequest):
    """Admin endpoint to approve driver commercial credentials"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM drivers WHERE id = ?", (driver_id,))
        drv = await cursor.fetchone()
        if not drv:
            raise HTTPException(status_code=404, detail="Driver not found")

        is_v = 1 if payload.is_verified else 0
        await db.execute("UPDATE drivers SET is_verified = ? WHERE id = ?", (is_v, driver_id))
        await db.commit()

        return {
            "status": "success",
            "driver_id": driver_id,
            "is_verified": bool(is_v),
            "message": f"Driver {drv['name']} verification set to {payload.is_verified}."
        }
    finally:
        await db.close()

@router.get("/providers/dashboard")
async def get_provider_dashboard(provider_phone: str = Query(...)):
    """Fleet dashboard for transport provider / driver showing active trips, vehicles, and earnings"""
    db = await get_db()
    try:
        clean_phone = re.sub(r'[^0-9]', '', str(provider_phone))
        last10 = clean_phone[-10:] if len(clean_phone) >= 10 else clean_phone

        c_veh = await db.execute("SELECT * FROM transport_vehicles WHERE phone LIKE ?", (f"%{last10}%",))
        vehicles = [dict(v) for v in await c_veh.fetchall()]
        veh_ids = [v["id"] for v in vehicles]

        bookings = []
        if veh_ids:
            placeholders = ",".join("?" * len(veh_ids))
            c_bk = await db.execute(f"""
                SELECT b.*, v.vehicle_number, v.vehicle_type 
                FROM transport_bookings b
                JOIN transport_vehicles v ON b.vehicle_id = v.id
                WHERE b.vehicle_id IN ({placeholders})
                ORDER BY b.created_at DESC
                LIMIT 25
            """, tuple(veh_ids))
            bookings = [dict(b) for b in await c_bk.fetchall()]

        total_trips = len(bookings)
        completed_trips = sum(1 for b in bookings if b.get("status") == "DELIVERED")
        active_trips = sum(1 for b in bookings if b.get("status") in ["ASSIGNED", "EN_ROUTE_TO_PICKUP", "ARRIVED_AT_FARM", "LOADING_COMPLETE", "IN_TRANSIT"])
        gross_earnings = sum(float(b.get("total_fare") or 0.0) for b in bookings if b.get("status") == "DELIVERED")

        return {
            "status": "success",
            "fleet_size": len(vehicles),
            "vehicles": vehicles,
            "total_trips": total_trips,
            "completed_trips": completed_trips,
            "active_trips": active_trips,
            "gross_earnings": round(gross_earnings, 2),
            "trips": bookings
        }
    finally:
        await db.close()


# ----------------- Quotes & Booking Engine -----------------

@router.post("/quote")
async def calculate_transport_quote(payload: TransportQuoteRequest):
    """Transparent fare quote calculator"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM transport_vehicles WHERE id = ?", (payload.vehicle_id,))
        veh = await cursor.fetchone()
        if not veh:
            raise HTTPException(status_code=404, detail="Vehicle not found")

        v = dict(veh)
        base_fare = float(v["base_fare"])
        km_rate = float(v["per_km_rate"])
        loading = float(v.get("loading_charge") or 150.0) if payload.include_labor else 0.0
        unloading = float(v.get("unloading_charge") or 150.0) if payload.include_labor else 0.0

        distance_charge = round(payload.distance_km * km_rate, 2)
        total_estimate = round(base_fare + distance_charge + loading + unloading, 2)

        return {
            "status": "success",
            "vehicle_type": v["vehicle_type"],
            "carrying_capacity_tons": v["carrying_capacity_tons"],
            "distance_km": payload.distance_km,
            "total_estimated_cost": total_estimate,
            "breakdown": {
                "base_fare": base_fare,
                "distance_rate_per_km": km_rate,
                "distance_charge": distance_charge,
                "loading_labor": loading,
                "unloading_labor": unloading,
                "total_estimated_fare": total_estimate
            }
        }
    finally:
        await db.close()

@router.post("/book")
async def book_transport(payload: CreateTransportBookingRequest):
    """Book an agricultural transit vehicle with 6-digit anti-theft OTPs"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM transport_vehicles WHERE id = ?", (payload.vehicle_id,))
        veh = await cursor.fetchone()
        if not veh:
            raise HTTPException(status_code=404, detail="Vehicle not found")

        v = dict(veh)
        cap = float(v["carrying_capacity_tons"])
        if payload.weight_tons > cap * 1.15:
            raise HTTPException(
                status_code=400,
                detail=f"Produce weight ({payload.weight_tons} Tons) exceeds vehicle rated capacity ({cap} Tons). Please choose a larger vehicle."
            )

        base_fare = float(v["base_fare"])
        km_charge = round(payload.distance_km * float(v["per_km_rate"]), 2)
        loading = float(v.get("loading_charge") or 150.0)
        total_fare = round(base_fare + km_charge + loading, 2)

        booking_id = f"TRN-BK-{uuid.uuid4().hex[:6].upper()}"
        pickup_otp = f"{random.randint(100000, 999999)}"
        delivery_otp = f"{random.randint(100000, 999999)}"
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        await db.execute("""
            INSERT INTO transport_bookings (
                id, vehicle_id, harvest_lot_id, provider_id, driver_id, farmer_name, farmer_phone,
                crop, weight_tons, pickup_location, delivery_location, estimated_distance_km,
                actual_distance_km, pickup_date, receiver_name, receiver_phone, special_instructions,
                vehicle_charge, distance_charge, loading_charge, total_fare, final_fare,
                pickup_otp, delivery_otp, status, payment_status, created_at, updated_at
            ) VALUES (
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, 'ASSIGNED', 'PENDING', ?, ?
            )
        """, (
            booking_id, payload.vehicle_id, payload.harvest_lot_id, v.get("provider_id"), v.get("driver_id"),
            payload.farmer_name, payload.farmer_phone, payload.crop, payload.weight_tons,
            payload.pickup_address, payload.drop_address, payload.distance_km, payload.distance_km,
            payload.scheduled_date, payload.receiver_name, payload.receiver_phone, payload.special_instructions,
            base_fare, km_charge, loading, total_fare, total_fare,
            pickup_otp, delivery_otp, now_str, now_str
        ))

        # Initial status log
        await db.execute("""
            INSERT INTO transport_status_logs (booking_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (?, 'NONE', 'ASSIGNED', 'FARMER', ?, 'Transport booking confirmed.', ?)
        """, (booking_id, payload.farmer_phone, now_str))

        # Initial breadcrumb
        pickup_lat, pickup_lon = 15.3647, 75.1240
        for district_key, coords in KARNATAKA_DISTRICT_COORDS.items():
            if district_key in payload.pickup_address.lower():
                pickup_lat, pickup_lon = coords
                break

        await db.execute("""
            INSERT INTO trip_tracking (booking_id, driver_id, latitude, longitude, speed_kmh, trip_status, timestamp)
            VALUES (?, ?, ?, ?, 0.0, 'Vehicle Assigned', ?)
        """, (booking_id, v.get("driver_id"), pickup_lat, pickup_lon, now_str))

        # Custody link if harvest_lot_id
        if payload.harvest_lot_id:
            custody_id = f"CUST-{uuid.uuid4().hex[:8].upper()}"
            await db.execute("""
                INSERT INTO lot_custody_logs (id, lot_id, action, actor_name, actor_role, details, location, timestamp)
                VALUES (?, ?, 'TRANSPORT_ASSIGNED', ?, 'TRANSPORTER', ?, ?, ?)
            """, (
                custody_id, payload.harvest_lot_id, v["provider_name"],
                f"Assigned {v['vehicle_type']} ({v['vehicle_number']}) for transit to {payload.drop_address}.",
                payload.pickup_address, now_str
            ))

        await db.commit()

        return {
            "status": "success",
            "booking_id": booking_id,
            "vehicle_type": v["vehicle_type"],
            "vehicle_number": v["vehicle_number"],
            "driver_name": v["provider_name"],
            "driver_phone": v["phone"],
            "crop": payload.crop,
            "weight_tons": payload.weight_tons,
            "total_fare": total_fare,
            "pickup_otp": pickup_otp,
            "delivery_otp": delivery_otp,
            "otp_security_explanation": "Share Pickup OTP only when vehicle arrives at farm gate. Share Delivery OTP only when produce arrives safely at APMC mandi.",
            "message": f"Transport booked! Driver {v['provider_name']} ({v['phone']}) assigned."
        }
    finally:
        await db.close()

@router.get("/bookings")
async def get_transport_bookings(
    farmer_phone: Optional[str] = Query(default=None),
    driver_id: Optional[str] = Query(default=None),
    vehicle_id: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None)
):
    """Retrieve transport bookings"""
    db = await get_db()
    try:
        query = """
            SELECT b.*, v.vehicle_type, v.vehicle_number, v.provider_name as driver_name, v.phone as driver_phone, v.rating
            FROM transport_bookings b
            LEFT JOIN transport_vehicles v ON b.vehicle_id = v.id
            WHERE 1=1
        """
        params = []

        if farmer_phone:
            clean_phone = re.sub(r'[^0-9]', '', str(farmer_phone))
            last10 = clean_phone[-10:] if len(clean_phone) >= 10 else clean_phone
            query += " AND (b.farmer_phone = ? OR b.farmer_phone LIKE ?)"
            params.extend([str(farmer_phone).strip(), f"%{last10}%"])

        if driver_id:
            query += " AND (b.driver_id = ? OR v.driver_id = ?)"
            params.extend([driver_id, driver_id])

        if vehicle_id:
            query += " AND b.vehicle_id = ?"
            params.append(vehicle_id)

        if status and status.lower() != "all":
            query += " AND UPPER(b.status) = UPPER(?)"
            params.append(status.strip())

        query += " ORDER BY b.created_at DESC LIMIT 30"

        cursor = await db.execute(query, tuple(params))
        rows = await cursor.fetchall()
        bookings = []
        for r in rows:
            b = dict(r)
            b["pickup_address"] = b.get("pickup_location") or "Farm Gate"
            b["drop_address"] = b.get("delivery_location") or "APMC Yard"
            b["distance_km"] = b.get("estimated_distance_km") or 0.0
            b["estimated_fare"] = b.get("total_fare") or 0.0
            bookings.append(b)

        return {
            "status": "success",
            "count": len(bookings),
            "bookings": bookings
        }
    finally:
        await db.close()

@router.get("/bookings/{booking_id}")
async def get_booking_detail(booking_id: str):
    """Retrieve complete booking record with delivery proof, status logs, and tracking points"""
    db = await get_db()
    try:
        cursor = await db.execute("""
            SELECT b.*, v.vehicle_type, v.vehicle_number, v.provider_name as driver_name, v.phone as driver_phone, v.rating, v.is_refrigerated
            FROM transport_bookings b
            LEFT JOIN transport_vehicles v ON b.vehicle_id = v.id
            WHERE b.id = ?
        """, (booking_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Booking not found")

        b_data = dict(row)

        c_logs = await db.execute("SELECT * FROM transport_status_logs WHERE booking_id = ? ORDER BY timestamp ASC", (booking_id,))
        b_data["status_logs"] = [dict(l) for l in await c_logs.fetchall()]

        c_proof = await db.execute("SELECT * FROM delivery_proofs WHERE booking_id = ?", (booking_id,))
        proof_row = await c_proof.fetchone()
        b_data["delivery_proof"] = dict(proof_row) if proof_row else None

        return {
            "status": "success",
            "booking": b_data
        }
    finally:
        await db.close()

@router.put("/bookings/{booking_id}/status")
async def update_trip_status(booking_id: str, payload: UpdateTripStatusRequest):
    """Driver or provider updates trip status along the transit lifecycle"""
    VALID_STATUSES = [
        "REQUESTED", "ACCEPTED", "ASSIGNED", "EN_ROUTE_TO_PICKUP", "ARRIVED_AT_FARM",
        "LOADING_COMPLETE", "IN_TRANSIT", "ARRIVED_AT_DESTINATION", "UNLOADING_COMPLETE", "DELIVERED", "CANCELLED"
    ]
    target_status = payload.status.upper().strip()
    if target_status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status '{payload.status}'. Valid: {VALID_STATUSES}")

    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM transport_bookings WHERE id = ?", (booking_id,))
        b = await cursor.fetchone()
        if not b:
            raise HTTPException(status_code=404, detail="Booking not found")

        b_dict = dict(b)
        prev_status = b_dict.get("status", "ASSIGNED")
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        await db.execute("""
            UPDATE transport_bookings 
            SET status = ?, updated_at = ?
            WHERE id = ?
        """, (target_status, now_str, booking_id))

        await db.execute("""
            INSERT INTO transport_status_logs (booking_id, previous_status, new_status, actor_role, actor_id, lat, lon, remarks, timestamp)
            VALUES (?, ?, ?, 'DRIVER', 'Driver', ?, ?, ?, ?)
        """, (booking_id, prev_status, target_status, payload.latitude, payload.longitude, payload.notes or f"Transit reached {target_status}", now_str))

        if payload.latitude and payload.longitude:
            await db.execute("""
                INSERT INTO trip_tracking (booking_id, driver_id, latitude, longitude, speed_kmh, trip_status, timestamp)
                VALUES (?, ?, ?, ?, 35.0, ?, ?)
            """, (booking_id, b_dict.get("driver_id"), payload.latitude, payload.longitude, target_status, now_str))

            await db.execute("""
                UPDATE transport_vehicles SET current_lat = ?, current_lon = ? WHERE id = ?
            """, (payload.latitude, payload.longitude, b_dict.get("vehicle_id")))

        if b_dict.get("harvest_lot_id"):
            custody_id = f"CUST-{uuid.uuid4().hex[:8].upper()}"
            await db.execute("""
                INSERT INTO lot_custody_logs (id, lot_id, action, actor_name, actor_role, details, location, timestamp)
                VALUES (?, ?, ?, 'Transit Driver', 'TRANSPORTER', ?, ?, ?)
            """, (
                custody_id, b_dict["harvest_lot_id"], target_status,
                f"Transit status changed to {target_status}. {payload.notes or ''}",
                b_dict["delivery_location"], now_str
            ))

        await db.commit()

        return {
            "status": "success",
            "booking_id": booking_id,
            "previous_status": prev_status,
            "new_status": target_status,
            "message": f"Status updated to {target_status}."
        }
    finally:
        await db.close()

@router.post("/verify-otp")
async def verify_transit_otp(payload: VerifyOtpRequest):
    """Verify Pickup or Delivery OTP"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM transport_bookings WHERE id = ?", (payload.booking_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Booking not found")

        b = dict(row)
        otp_type = payload.otp_type.lower().strip()
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        if otp_type == "pickup":
            if str(b["pickup_otp"]).strip() != payload.otp_code.strip():
                raise HTTPException(status_code=400, detail="Invalid Pickup OTP. Please ask farmer for the correct 6-digit code.")

            new_status = "IN_TRANSIT"
            await db.execute("""
                UPDATE transport_bookings 
                SET status = ?, pickup_confirmed_at = ?, updated_at = ? 
                WHERE id = ?
            """, (new_status, now_str, now_str, payload.booking_id))
            msg = "Pickup OTP verified! Produce loaded and transit is in progress."
        else:
            if str(b["delivery_otp"]).strip() != payload.otp_code.strip():
                raise HTTPException(status_code=400, detail="Invalid Delivery OTP. Please ask mandi receiver for the correct 6-digit code.")

            new_status = "DELIVERED"
            await db.execute("""
                UPDATE transport_bookings 
                SET status = ?, delivered_at = ?, payment_status = 'PENDING_SETTLEMENT', updated_at = ? 
                WHERE id = ?
            """, (new_status, now_str, now_str, payload.booking_id))
            msg = "Delivery OTP verified! Produce successfully delivered at destination mandi."

        await db.execute("""
            INSERT INTO transport_status_logs (booking_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (?, ?, ?, 'OTP_VERIFIED', 'AntiTheftEngine', ?, ?)
        """, (payload.booking_id, b.get("status"), new_status, f"{otp_type.capitalize()} OTP verified successfully.", now_str))

        await db.commit()

        return {
            "status": "success",
            "booking_id": payload.booking_id,
            "new_transit_status": new_status,
            "message": msg
        }
    finally:
        await db.close()

@router.post("/bookings/{booking_id}/cancel")
async def cancel_transport_booking(booking_id: str):
    """Cancel a pending transport reservation prior to transit"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM transport_bookings WHERE id = ?", (booking_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Booking not found")

        b = dict(row)
        if b.get("status") in ["IN_TRANSIT", "DELIVERED", "ARRIVED_AT_DESTINATION"]:
            raise HTTPException(status_code=400, detail="Cannot cancel a trip that is already in transit or delivered.")

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        await db.execute("UPDATE transport_bookings SET status = 'CANCELLED', updated_at = ? WHERE id = ?", (now_str, booking_id))
        await db.commit()

        return {"status": "success", "message": f"Booking {booking_id} cancelled successfully."}
    finally:
        await db.close()


# ----------------- Live GPS Tracking & Telemetry -----------------

@router.post("/trips/{booking_id}/location")
async def record_trip_location(booking_id: str, payload: RecordLocationRequest):
    """Driver mobile app telemetry stream"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM transport_bookings WHERE id = ?", (booking_id,))
        b = await cursor.fetchone()
        if not b:
            raise HTTPException(status_code=404, detail="Booking not found")

        b_dict = dict(b)
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        await db.execute("""
            INSERT INTO trip_tracking (
                booking_id, driver_id, latitude, longitude, speed_kmh,
                heading, battery_pct, trip_status, timestamp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            booking_id, b_dict.get("driver_id"), payload.latitude, payload.longitude,
            payload.speed_kmh, payload.heading, payload.battery_level or 90,
            payload.milestone or "In Transit", now_str
        ))

        if b_dict.get("vehicle_id"):
            await db.execute("""
                UPDATE transport_vehicles 
                SET current_lat = ?, current_lon = ? 
                WHERE id = ?
            """, (payload.latitude, payload.longitude, b_dict["vehicle_id"]))

        await db.commit()

        return {
            "status": "success",
            "booking_id": booking_id,
            "recorded_at": now_str
        }
    finally:
        await db.close()

@router.get("/trips/{booking_id}/live")
async def get_live_trip_tracking(booking_id: str):
    """Live real-time GPS tracking monitor"""
    db = await get_db()
    try:
        cursor = await db.execute("""
            SELECT b.*, v.vehicle_number, v.vehicle_type, v.provider_name as driver_name, v.phone as driver_phone
            FROM transport_bookings b
            LEFT JOIN transport_vehicles v ON b.vehicle_id = v.id
            WHERE b.id = ?
        """, (booking_id,))
        b_row = await cursor.fetchone()
        if not b_row:
            raise HTTPException(status_code=404, detail="Booking not found")

        b = dict(b_row)

        c_trk = await db.execute("""
            SELECT latitude, longitude, speed_kmh, trip_status as milestone, timestamp 
            FROM trip_tracking 
            WHERE booking_id = ? 
            ORDER BY timestamp ASC
        """, (booking_id,))
        breadcrumbs = [dict(t) for t in await c_trk.fetchall()]

        start_lat, start_lon = 15.3647, 75.1240
        end_lat, end_lon = 15.4589, 75.0078

        for d_key, coords in KARNATAKA_DISTRICT_COORDS.items():
            if d_key in b["pickup_location"].lower():
                start_lat, start_lon = coords
            if d_key in b["delivery_location"].lower():
                end_lat, end_lon = coords

        total_dist_km = float(b.get("estimated_distance_km") or calculate_haversine_distance(start_lat, start_lon, end_lat, end_lon) or 35.0)

        if breadcrumbs:
            latest = breadcrumbs[-1]
            curr_lat = latest["latitude"]
            curr_lon = latest["longitude"]
            speed = latest.get("speed_kmh", 45.0)
            status_desc = latest.get("milestone", "In Transit")
        else:
            status = b.get("status", "ASSIGNED")
            progress_ratio = {
                "ASSIGNED": 0.05,
                "EN_ROUTE_TO_PICKUP": 0.15,
                "ARRIVED_AT_FARM": 0.20,
                "LOADING_COMPLETE": 0.25,
                "IN_TRANSIT": 0.65,
                "ARRIVED_AT_DESTINATION": 0.95,
                "DELIVERED": 1.0
            }.get(status, 0.5)

            curr_lat = round(start_lat + (end_lat - start_lat) * progress_ratio, 4)
            curr_lon = round(start_lon + (end_lon - start_lon) * progress_ratio, 4)
            speed = 48.0 if status == "IN_TRANSIT" else 0.0
            status_desc = f"Trip Status: {status}"

            breadcrumbs = [
                {"latitude": start_lat, "longitude": start_lon, "speed_kmh": 0.0, "milestone": "Farmgate Pickup Point", "timestamp": b["created_at"]},
                {"latitude": curr_lat, "longitude": curr_lon, "speed_kmh": speed, "milestone": status_desc, "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")},
                {"latitude": end_lat, "longitude": end_lon, "speed_kmh": 0.0, "milestone": "Destination APMC Yard", "timestamp": b["pickup_date"]}
            ]

        remaining_km = round(calculate_haversine_distance(curr_lat, curr_lon, end_lat, end_lon), 1)
        eta_minutes = int((remaining_km / max(25.0, speed)) * 60.0) if speed > 0 else int(remaining_km * 2.0)

        return {
            "status": "success",
            "booking_id": booking_id,
            "vehicle_number": b.get("vehicle_number"),
            "driver_name": b.get("driver_name"),
            "driver_phone": b.get("driver_phone"),
            "trip_status": b.get("status"),
            "current_location": {
                "latitude": curr_lat,
                "longitude": curr_lon,
                "speed_kmh": speed,
                "milestone": status_desc
            },
            "pickup_location": {"address": b["pickup_location"], "latitude": start_lat, "longitude": start_lon},
            "delivery_location": {"address": b["delivery_location"], "latitude": end_lat, "longitude": end_lon},
            "total_distance_km": total_dist_km,
            "remaining_distance_km": remaining_km,
            "eta_minutes": eta_minutes,
            "eta_time": (datetime.now() + timedelta(minutes=eta_minutes)).strftime("%I:%M %p"),
            "breadcrumbs": breadcrumbs,
            "anti_theft_pickup_otp": b.get("pickup_otp"),
            "anti_theft_delivery_otp": b.get("delivery_otp")
        }
    finally:
        await db.close()


# ----------------- Delivery Proof & Receipt -----------------

@router.post("/trips/{booking_id}/delivery-proof")
async def submit_delivery_proof(booking_id: str, payload: SubmitDeliveryProofRequest):
    """Mandi Commission Agent or Transporter submits final weighment and delivery proof"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM transport_bookings WHERE id = ?", (booking_id,))
        b_row = await cursor.fetchone()
        if not b_row:
            raise HTTPException(status_code=404, detail="Booking not found")

        b = dict(b_row)
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        seal_payload = f"{booking_id}:{payload.actual_weight_tons}:{payload.weighbridge_slip_number}:{payload.receiver_name}:{now_str}"
        tamper_seal = hashlib.sha256(seal_payload.encode()).hexdigest()
        proof_id = f"PRF-{uuid.uuid4().hex[:6].upper()}"

        deliv_kg = round(payload.actual_weight_tons * 1000.0, 1)
        loaded_kg = round(float(b["weight_tons"]) * 1000.0, 1)

        await db.execute("""
            INSERT INTO delivery_proofs (
                id, booking_id, harvest_lot_id, receiver_name, receiver_phone,
                quantity_loaded_kg, quantity_delivered_kg, quantity_damaged_kg,
                pickup_timestamp, delivery_timestamp, pickup_otp_verified, delivery_otp_verified,
                proof_photo_url, receiver_signature_digest, weighbridge_slip_no,
                remarks, dispute_status, created_at
            ) VALUES (
                ?, ?, ?, ?, ?,
                ?, ?, 0.0,
                ?, ?, 1, 1,
                ?, ?, ?,
                ?, 'RESOLVED', ?
            )
        """, (
            proof_id, booking_id, b.get("harvest_lot_id"), payload.receiver_name, payload.receiver_phone,
            loaded_kg, deliv_kg, b.get("pickup_confirmed_at") or now_str, now_str,
            payload.photo_url, tamper_seal, payload.weighbridge_slip_number,
            payload.discrepancy_notes, now_str
        ))

        await db.execute("""
            UPDATE transport_bookings 
            SET status = 'DELIVERED', 
                actual_quantity_delivered_tons = ?,
                delivered_at = ?,
                payment_status = 'PENDING_SETTLEMENT',
                updated_at = ?
            WHERE id = ?
        """, (payload.actual_weight_tons, now_str, now_str, booking_id))

        if b.get("harvest_lot_id"):
            custody_id = f"CUST-{uuid.uuid4().hex[:8].upper()}"
            await db.execute("""
                INSERT INTO lot_custody_logs (id, lot_id, action, actor_name, actor_role, details, location, timestamp)
                VALUES (?, ?, 'DELIVERED', ?, 'MANDI_BUYER', ?, ?, ?)
            """, (
                custody_id, b["harvest_lot_id"], payload.receiver_name,
                f"Delivered {payload.actual_weight_tons} Tons at Mandi. Slip: {payload.weighbridge_slip_number}. SHA: {tamper_seal[:12]}...",
                b["delivery_location"], now_str
            ))

        await db.commit()

        return {
            "status": "success",
            "proof_id": proof_id,
            "tamper_seal_hash": tamper_seal,
            "message": "Delivery proof verified! Transit officially completed."
        }
    finally:
        await db.close()

@router.get("/trips/{booking_id}/receipt")
async def get_delivery_receipt(booking_id: str):
    """Generate verifiable digital delivery receipt with weighment shrinkage analysis and legal seal"""
    db = await get_db()
    try:
        cursor = await db.execute("""
            SELECT b.*, v.vehicle_number, v.vehicle_type, v.provider_name as driver_name, v.phone as driver_phone
            FROM transport_bookings b
            LEFT JOIN transport_vehicles v ON b.vehicle_id = v.id
            WHERE b.id = ?
        """, (booking_id,))
        b_row = await cursor.fetchone()
        if not b_row:
            raise HTTPException(status_code=404, detail="Booking not found")

        b = dict(b_row)

        c_proof = await db.execute("SELECT * FROM delivery_proofs WHERE booking_id = ?", (booking_id,))
        p_row = await c_proof.fetchone()
        proof = dict(p_row) if p_row else {}

        initial_weight = float(b["weight_tons"])
        final_weight = float(proof.get("quantity_delivered_kg") / 1000.0 if proof.get("quantity_delivered_kg") else (b.get("actual_quantity_delivered_tons") or initial_weight))
        shrinkage_tons = round(max(0.0, initial_weight - final_weight), 3)
        shrinkage_percent = round((shrinkage_tons / initial_weight) * 100.0, 2) if initial_weight > 0 else 0.0

        tamper_seal = proof.get("receiver_signature_digest") or hashlib.sha256(f"{booking_id}:{final_weight}:{b['created_at']}".encode()).hexdigest()

        return {
            "status": "success",
            "receipt_id": f"RCPT-TRN-{booking_id[-6:]}",
            "booking_id": booking_id,
            "harvest_lot_id": b.get("harvest_lot_id"),
            "vehicle_details": {
                "vehicle_number": b.get("vehicle_number"),
                "vehicle_type": b.get("vehicle_type"),
                "driver_name": b.get("driver_name"),
                "driver_phone": b.get("driver_phone")
            },
            "consignor_farmer": {
                "name": b["farmer_name"],
                "phone": b["farmer_phone"],
                "origin": b["pickup_location"]
            },
            "consignee_receiver": {
                "name": proof.get("receiver_name") or b.get("receiver_name", "APMC Agent"),
                "destination": b["delivery_location"],
                "weighbridge_slip": proof.get("weighbridge_slip_no", "APMC-SLIP-DEFAULT")
            },
            "cargo_audit": {
                "crop": b["crop"],
                "dispatched_weight_tons": initial_weight,
                "received_weight_tons": final_weight,
                "transit_shrinkage_kg": round(shrinkage_tons * 1000.0, 1),
                "shrinkage_loss_percentage": f"{shrinkage_percent}% (Normal agricultural moisture loss)" if shrinkage_percent < 3.0 else f"{shrinkage_percent}% (Elevated)"
            },
            "financial_breakdown": {
                "base_vehicle_charge": float(b.get("vehicle_charge") or 350.0),
                "distance_transit_charge": float(b.get("distance_charge") or 0.0),
                "loading_unloading_labor": float(b.get("loading_charge") or 150.0),
                "total_fare": float(b.get("total_fare") or 0.0),
                "payment_status": b.get("payment_status", "PENDING_SETTLEMENT")
            },
            "tamper_evident_seal": tamper_seal,
            "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
    finally:
        await db.close()


# ----------------- Shared Village Transport Pooling -----------------

@router.get("/pools")
async def list_transport_pools(
    village: Optional[str] = Query(default=None),
    mandi: Optional[str] = Query(default=None)
):
    """List available village transport pools"""
    village = village.default if hasattr(village, 'default') else village
    mandi = mandi.default if hasattr(mandi, 'default') else mandi

    db = await get_db()
    try:
        query = "SELECT * FROM harvest_pools WHERE status IN ('OPEN', 'FULL')"
        params = []
        if village and village.lower() != "all":
            query += " AND LOWER(village) LIKE LOWER(?)"
            params.append(f"%{village.strip()}%")
        if mandi and mandi.lower() != "all":
            query += " AND LOWER(destination_mandi) LIKE LOWER(?)"
            params.append(f"%{mandi.strip()}%")

        query += " ORDER BY scheduled_date ASC"

        cursor = await db.execute(query, tuple(params))
        pools = [dict(r) for r in await cursor.fetchall()]

        for p in pools:
            c_mem = await db.execute("SELECT COUNT(*) as cnt FROM harvest_pool_members WHERE pool_id = ?", (p["id"],))
            cnt_row = await c_mem.fetchone()
            p["member_count"] = cnt_row["cnt"] if cnt_row else 1
            max_c = float(p["max_capacity_kg"])
            curr_w = float(p["current_weight_kg"])
            p["available_space_kg"] = max(0.0, max_c - curr_w)
            p["utilization_percent"] = round((curr_w / max_c) * 100.0, 1) if max_c > 0 else 0.0

        return {
            "status": "success",
            "count": len(pools),
            "pools": pools
        }
    finally:
        await db.close()

@router.post("/pools/create")
async def create_transport_pool(payload: CreatePoolGroupRequest):
    """Create a new village transport pool"""
    db = await get_db()
    try:
        pool_id = f"POOL-{uuid.uuid4().hex[:6].upper()}"
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        v_low = payload.vehicle_type.lower()
        if "5t" in v_low and "1.5" not in v_low:
            cap_kg, fare = 5000.0, 3400.0
        elif "3t" in v_low or "407" in v_low:
            cap_kg, fare = 3000.0, 2200.0
        else:
            cap_kg, fare = 1500.0, 1200.0

        initial_weight = 0.0

        await db.execute("""
            INSERT INTO harvest_pools (
                id, creator_phone, creator_name, village, destination_mandi, vehicle_type,
                max_capacity_kg, current_weight_kg, base_fare, per_km_rate, estimated_distance_km,
                total_fare, scheduled_date, delivery_window, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 350.0, 18.0, 35.0, ?, ?, 'Morning (07:00 - 11:00)', 'OPEN', ?)
        """, (
            pool_id, payload.creator_phone, payload.creator_name, payload.village, payload.destination_mandi, payload.vehicle_type,
            cap_kg, initial_weight, fare, payload.scheduled_date, now_str
        ))

        if payload.initial_lot_id:
            c_lot = await db.execute("SELECT * FROM harvest_lots WHERE id = ?", (payload.initial_lot_id,))
            lot = await c_lot.fetchone()
            if lot:
                lot_dict = dict(lot)
                lot_wt = float(lot_dict["weight_kg"])
                mem_id = f"MEM-{uuid.uuid4().hex[:6].upper()}"
                await db.execute("""
                    INSERT INTO harvest_pool_members (id, pool_id, lot_id, farmer_phone, farmer_name, crop, weight_kg, fare_share, status, joined_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?)
                """, (mem_id, pool_id, payload.initial_lot_id, payload.creator_phone, payload.creator_name, lot_dict["crop"], lot_wt, fare, now_str))

                await db.execute("UPDATE harvest_pools SET current_weight_kg = ? WHERE id = ?", (lot_wt, pool_id))
                await db.execute("UPDATE harvest_lots SET status = 'POOLED', pool_id = ? WHERE id = ?", (pool_id, payload.initial_lot_id))

        await db.commit()

        return {
            "status": "success",
            "pool_id": pool_id,
            "village": payload.village,
            "destination_mandi": payload.destination_mandi,
            "max_capacity_kg": cap_kg,
            "total_fare": fare,
            "scheduled_date": payload.scheduled_date,
            "message": f"Transport pool {pool_id} created for {payload.village} -> {payload.destination_mandi}."
        }
    finally:
        await db.close()
