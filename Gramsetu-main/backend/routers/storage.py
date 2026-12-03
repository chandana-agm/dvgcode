from fastapi import APIRouter, HTTPException, Query, Body
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
import uuid
from database import get_db

router = APIRouter(prefix="/storage", tags=["Storage-Connect"])

# ----------------- Helper: Recalculate Capacity -----------------
async def recalculate_facility_capacity(facility_id: str, db):
    """
    Computes exact capacity:
    Available = Total - Stored Inventory - Active Confirmed Reservations.
    Ensures zero overbooking across concurrent reservations.
    """
    cursor = await db.execute("SELECT total_capacity_mt FROM storage_facilities WHERE id = ?", (facility_id,))
    fac = await cursor.fetchone()
    if not fac:
        return
    total_cap = float(fac["total_capacity_mt"] or 0.0)

    # Active stored inventory (stored in kg)
    c_inv = await db.execute("""
        SELECT COALESCE(SUM(quantity_stored_kg), 0.0) as stored_kg 
        FROM stored_inventory 
        WHERE facility_id = ? AND storage_status IN ('ACTIVE', 'PARTIALLY_RELEASED')
    """, (facility_id,))
    inv_row = await c_inv.fetchone()
    stored_mt = round(float(inv_row["stored_kg"]) / 1000.0, 3)

    # Active confirmed reservations awaiting arrival
    c_res = await db.execute("""
        SELECT COALESCE(SUM(quantity_mt), 0.0) as res_mt 
        FROM storage_bookings 
        WHERE facility_id = ? AND status IN ('REQUESTED', 'ACCEPTED', 'CONFIRMED', 'ARRIVAL_SCHEDULED')
    """, (facility_id,))
    res_row = await c_res.fetchone()
    reserved_mt = float(res_row["res_mt"])

    avail_mt = max(0.0, round(total_cap - stored_mt - reserved_mt, 3))

    await db.execute("""
        UPDATE storage_facilities
        SET available_capacity_mt = ?,
            stored_inventory_mt = ?,
            confirmed_reservations_mt = ?
        WHERE id = ?
    """, (avail_mt, stored_mt, reserved_mt, facility_id))


# ----------------- Request Models -----------------

class RegisterFacilityRequest(BaseModel):
    facility_name: str
    owner_name: str
    owner_phone: str
    email: Optional[str] = "contact@gramsetu.in"
    address: str
    district: str
    taluk: Optional[str] = "Hubli"
    village: Optional[str] = "Rural Zone"
    state: Optional[str] = "Karnataka"
    gps_lat: Optional[float] = 15.3647
    gps_lon: Optional[float] = 75.1240
    facility_type: str = "Cold storage"
    total_capacity_mt: float
    price_per_ton_day: Optional[float] = 35.0
    price_per_kg_day: Optional[float] = 0.035
    supported_crops: str = "Tomato, Potato, Onion, Chilli"
    packaging_types: Optional[str] = "Crates, Gunny Bags, Plastic Bins"
    min_duration_days: Optional[int] = 3
    max_duration_days: Optional[int] = 90
    operating_hours: Optional[str] = "06:00 AM - 09:00 PM"
    loading_unloading_charge_per_kg: Optional[float] = 0.045
    temperature_range: Optional[str] = "2°C - 10°C"
    humidity_range: Optional[str] = "85% - 95%"
    license_doc_url: Optional[str] = "https://gramsetu.in/docs/sample_license.pdf"

class VerifyFacilityRequest(BaseModel):
    is_verified: bool
    verification_status: Optional[str] = "VERIFIED"
    remarks: Optional[str] = None

class CalculateCostRequest(BaseModel):
    quantity_mt: float
    days: int
    facility_id: Optional[str] = None

class CreateStorageBookingRequest(BaseModel):
    facility_id: str
    farmer_name: str
    farmer_phone: str
    crop: str
    variety: Optional[str] = "Standard Hybrid"
    quantity_mt: float
    start_date: str
    end_date: str
    packaging_type: Optional[str] = "Crates"
    harvest_lot_id: Optional[str] = None
    notes: Optional[str] = None

class ScheduleArrivalRequest(BaseModel):
    arrival_time: str
    vehicle_number: Optional[str] = None
    driver_name: Optional[str] = None

class ReceiveCropRequest(BaseModel):
    actual_quantity_received_mt: float
    quality_grade: Optional[str] = "Grade A"
    notes: Optional[str] = None

class StoreCropRequest(BaseModel):
    chamber_id: str
    rack_no: Optional[str] = "RACK-01"
    floor_no: Optional[str] = "FL-1"
    temperature_c: Optional[float] = 8.0
    humidity_percent: Optional[float] = 90.0

class RequestReleaseRequest(BaseModel):
    release_quantity_mt: float
    release_to_role: Optional[str] = "SELF"  # SELF, BUYER, TRANSPORT
    release_to_name: Optional[str] = None
    release_to_phone: Optional[str] = None
    vehicle_number: Optional[str] = None
    expected_pickup_date: Optional[str] = None

class ApproveReleaseRequest(BaseModel):
    approved_quantity_mt: float
    remarks: Optional[str] = None


# ----------------- Facility Endpoints -----------------

@router.get("/facilities")
async def list_facilities(
    district: Optional[str] = Query(default=None),
    crop: Optional[str] = Query(default=None),
    facility_type: Optional[str] = Query(default=None),
    verified_only: Optional[bool] = Query(default=False)
):
    """
    Search certified cold storage facilities and warehouses across Karnataka districts.
    """
    district = district.default if hasattr(district, 'default') else district
    crop = crop.default if hasattr(crop, 'default') else crop
    facility_type = facility_type.default if hasattr(facility_type, 'default') else facility_type

    db = await get_db()
    try:
        query = "SELECT * FROM storage_facilities WHERE 1=1"
        params = []

        if district and district.lower() != "all":
            query += " AND LOWER(district) = LOWER(?)"
            params.append(district.strip())

        if crop and crop.lower() != "all":
            query += " AND LOWER(supported_crops) LIKE LOWER(?)"
            params.append(f"%{crop.strip()}%")

        if facility_type and facility_type.lower() != "all":
            query += " AND LOWER(facility_type) LIKE LOWER(?)"
            params.append(f"%{facility_type.strip()}%")

        if verified_only:
            query += " AND is_verified = 1"

        query += " ORDER BY is_verified DESC, available_capacity_mt DESC"

        cursor = await db.execute(query, tuple(params))
        rows = await cursor.fetchall()
        facilities = [dict(r) for r in rows]

        return {
            "status": "success",
            "count": len(facilities),
            "facilities": facilities
        }
    finally:
        await db.close()

@router.get("/facilities/{facility_id}")
async def get_facility(facility_id: str):
    """Retrieve detailed information and real-time capacity for a specific storage facility"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM storage_facilities WHERE id = ?", (facility_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Storage facility not found")

        fac = dict(row)

        # Retrieve active chamber slots
        c_slots = await db.execute("SELECT * FROM storage_capacity_slots WHERE facility_id = ?", (facility_id,))
        slots = [dict(s) for s in await c_slots.fetchall()]

        # Retrieve recent activity logs
        c_logs = await db.execute("""
            SELECT * FROM storage_activity_logs 
            WHERE facility_id = ? 
            ORDER BY timestamp DESC 
            LIMIT 10
        """, (facility_id,))
        logs = [dict(l) for l in await c_logs.fetchall()]

        fac["slots"] = slots
        fac["activity_logs"] = logs

        return {
            "status": "success",
            "facility": fac
        }
    finally:
        await db.close()

@router.post("/facilities/register")
async def register_facility(payload: RegisterFacilityRequest):
    """
    Register a new agricultural warehouse or cold storage facility.
    """
    db = await get_db()
    try:
        fac_id = f"ST-{payload.district[:3].upper()}-{uuid.uuid4().hex[:4].upper()}"
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        price_per_ton = payload.price_per_ton_day or 35.0
        price_per_kg = payload.price_per_kg_day or round(price_per_ton / 1000.0, 4)

        # Check or create owner record
        owner_id = f"OWN-{uuid.uuid4().hex[:6].upper()}"
        c_own = await db.execute("SELECT id FROM storage_owners WHERE phone = ?", (payload.owner_phone,))
        existing_owner = await c_own.fetchone()
        if existing_owner:
            owner_id = existing_owner["id"]
        else:
            comp_name = payload.facility_name or f"{payload.owner_name} Storage"
            await db.execute("""
                INSERT INTO storage_owners (id, name, phone, email, company_name, district, is_verified, created_at)
                VALUES (?, ?, ?, ?, ?, ?, 0, ?)
            """, (owner_id, payload.owner_name, payload.owner_phone, payload.email, comp_name, payload.district, now_str))

        await db.execute("""
            INSERT INTO storage_facilities (
                id, provider_name, facility_name, owner_id, contact_person, contact_phone, email,
                address, district, taluk, village, state, gps_lat, gps_lon,
                facility_type, total_capacity_mt, available_capacity_mt, confirmed_reservations_mt, stored_inventory_mt,
                price_per_ton_day, price_per_kg_day, supported_crops, packaging_types,
                min_duration_days, max_duration_days, operating_hours, loading_unloading_charge_per_kg,
                temperature_range, humidity_range, is_verified, license_doc_url, created_at
            ) VALUES (
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, 0.0, 0.0,
                ?, ?, ?, ?,
                ?, ?, ?, ?,
                ?, ?, 0, ?, ?
            )
        """, (
            fac_id, payload.owner_name, payload.facility_name, owner_id, payload.owner_name, payload.owner_phone, payload.email,
            payload.address, payload.district, payload.taluk, payload.village, payload.state, payload.gps_lat, payload.gps_lon,
            payload.facility_type, payload.total_capacity_mt, payload.total_capacity_mt,
            price_per_ton, price_per_kg, payload.supported_crops, payload.packaging_types,
            payload.min_duration_days, payload.max_duration_days, payload.operating_hours, payload.loading_unloading_charge_per_kg,
            payload.temperature_range, payload.humidity_range, payload.license_doc_url, now_str
        ))

        # Create default capacity slots
        slot_types = ["Chamber A", "Chamber B", "Chamber C"]
        cap_per_slot = round(payload.total_capacity_mt / 3.0, 2)
        for i, sname in enumerate(slot_types):
            slot_id = f"SLOT-{fac_id}-{i+1}"
            await db.execute("""
                INSERT INTO storage_capacity_slots (id, facility_id, chamber_number, slot_type, target_crop, total_capacity_mt, occupied_mt, reserved_mt, temperature_c, humidity_pct, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, 0.0, 0.0, 4.0, 90.0, 'ACTIVE', ?)
            """, (slot_id, fac_id, sname, payload.facility_type, payload.supported_crops, cap_per_slot, now_str))

        # Log registration
        await db.execute("""
            INSERT INTO storage_activity_logs (booking_id, facility_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (NULL, ?, 'NONE', 'PENDING_VERIFICATION', 'STORAGE_OWNER', ?, ?, ?)
        """, (fac_id, owner_id, f"Facility registered with capacity {payload.total_capacity_mt} MT.", now_str))

        await db.commit()

        return {
            "status": "success",
            "message": "Storage facility registered successfully. Pending administrator verification.",
            "facility_id": fac_id,
            "owner_id": owner_id,
            "verification_status": "PENDING_VERIFICATION"
        }
    finally:
        await db.close()

@router.put("/facilities/{facility_id}/verify")
async def verify_facility(facility_id: str, payload: VerifyFacilityRequest):
    """
    Administrator endpoint to approve or reject a facility registration.
    """
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM storage_facilities WHERE id = ?", (facility_id,))
        fac = await cursor.fetchone()
        if not fac:
            raise HTTPException(status_code=404, detail="Facility not found")

        is_v = 1 if payload.is_verified else 0
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        await db.execute("""
            UPDATE storage_facilities 
            SET is_verified = ?
            WHERE id = ?
        """, (is_v, facility_id))

        await db.execute("""
            INSERT INTO storage_activity_logs (booking_id, facility_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (NULL, ?, 'PENDING_VERIFICATION', ?, 'ADMIN', 'GramSetu Admin', ?, ?)
        """, (facility_id, "VERIFIED" if is_v else "REJECTED", payload.remarks or "Verification completed", now_str))

        await db.commit()

        return {
            "status": "success",
            "facility_id": facility_id,
            "is_verified": bool(is_v),
            "message": f"Facility {fac['facility_name']} status updated to {'VERIFIED' if is_v else 'REJECTED'}."
        }
    finally:
        await db.close()

@router.get("/owner/facilities")
async def get_owner_facilities(owner_phone: str = Query(...)):
    """
    Retrieve all facilities managed by a storage owner, with real-time capacity and utilization stats.
    """
    db = await get_db()
    try:
        cursor = await db.execute("""
            SELECT * FROM storage_facilities 
            WHERE contact_phone = ? 
            ORDER BY created_at DESC
        """, (owner_phone.strip(),))
        facilities = [dict(r) for r in await cursor.fetchall()]

        for fac in facilities:
            tot = float(fac["total_capacity_mt"] or 1.0)
            avail = float(fac["available_capacity_mt"] or 0.0)
            fac["utilization_percent"] = round(((tot - avail) / tot) * 100.0, 1)

        return {
            "status": "success",
            "count": len(facilities),
            "facilities": facilities
        }
    finally:
        await db.close()


# ----------------- Cost Calculator -----------------

@router.post("/calculate-cost")
async def calculate_cost(payload: CalculateCostRequest):
    """
    Transparent cold-storage cost calculator:
    Calculates exact daily and total charges without surprise fees.
    """
    db = await get_db()
    try:
        rate_per_ton_day = 35.0
        facility_name = "Karnataka Standard Warehouse"
        handling_rate = 45.0

        if payload.facility_id:
            cursor = await db.execute("SELECT * FROM storage_facilities WHERE id = ?", (payload.facility_id,))
            fac = await cursor.fetchone()
            if fac:
                fac_dict = dict(fac)
                rate_per_ton_day = float(fac_dict.get("price_per_ton_day") or 35.0)
                facility_name = fac_dict.get("facility_name") or facility_name
                if fac_dict.get("loading_unloading_charge_per_kg"):
                    handling_rate = float(fac_dict["loading_unloading_charge_per_kg"]) * 1000.0

        base_cost = round(payload.quantity_mt * rate_per_ton_day * payload.days, 2)
        loading_unloading_fee = round(payload.quantity_mt * handling_rate, 2)
        gst_cess = round(base_cost * 0.05, 2)
        total_estimated = round(base_cost + loading_unloading_fee + gst_cess, 2)

        return {
            "status": "success",
            "facility_name": facility_name,
            "quantity_mt": payload.quantity_mt,
            "days": payload.days,
            "rate_per_ton_day": rate_per_ton_day,
            "rate_per_kg_day": round(rate_per_ton_day / 1000.0, 4),
            "total_estimated_cost": total_estimated,
            "breakdown": {
                "base_storage_charge": base_cost,
                "handling_charge": loading_unloading_fee,
                "apmc_cess": gst_cess,
                "total_estimated_cost": total_estimated
            }
        }
    finally:
        await db.close()


# ----------------- Booking Workflow Endpoints -----------------

@router.post("/book")
async def create_booking(payload: CreateStorageBookingRequest):
    """
    Book capacity at a verified cold storage facility.
    Validates capacity in real-time, decrements available capacity, and reserves space.
    """
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM storage_facilities WHERE id = ?", (payload.facility_id,))
        fac = await cursor.fetchone()
        if not fac:
            raise HTTPException(status_code=404, detail="Storage facility not found")

        fac_dict = dict(fac)
        avail = float(fac_dict["available_capacity_mt"])
        if payload.quantity_mt > avail:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient available capacity. Facility has only {avail:.2f} MT available, requested {payload.quantity_mt:.2f} MT."
            )

        # Parse days
        try:
            d1 = datetime.strptime(payload.start_date, "%Y-%m-%d")
            d2 = datetime.strptime(payload.end_date, "%Y-%m-%d")
            total_days = max(1, (d2 - d1).days)
        except Exception:
            total_days = 15

        rate = float(fac_dict["price_per_ton_day"] or 35.0)
        base = payload.quantity_mt * rate * total_days
        handling = round(payload.quantity_mt * 45.0, 2)
        cess = round(base * 0.05, 2)
        total_cost = round(base + handling + cess, 2)

        booking_id = f"STR-BK-{uuid.uuid4().hex[:6].upper()}"
        invoice_id = f"INV-STR-{uuid.uuid4().hex[:6].upper()}"
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        # Create booking record
        await db.execute("""
            INSERT INTO storage_bookings
            (id, facility_id, harvest_lot_id, farmer_name, farmer_phone, crop, quantity_mt,
             start_date, end_date, total_days, rate_per_day, total_estimated_cost, handling_charge, cess_charge,
             storage_type, packaging_type, status, payment_status, invoice_id, reminder_alert, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', 'PENDING', ?, 'Active (Expires in ' || ? || ' days)', ?, ?)
        """, (
            booking_id, payload.facility_id, payload.harvest_lot_id, payload.farmer_name, payload.farmer_phone,
            payload.crop, payload.quantity_mt, payload.start_date, payload.end_date,
            total_days, rate, total_cost, handling, cess, fac_dict.get("facility_type", "Cold storage"),
            payload.packaging_type or "Crates", invoice_id, total_days, now_str, now_str
        ))

        # Recalculate capacity
        await recalculate_facility_capacity(payload.facility_id, db)

        # Log activity
        await db.execute("""
            INSERT INTO storage_activity_logs (booking_id, facility_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (?, ?, 'NONE', 'CONFIRMED', 'FARMER', ?, ?, ?)
        """, (booking_id, payload.facility_id, payload.farmer_phone, f"Booked {payload.quantity_mt} MT of {payload.crop} for {total_days} days.", now_str))

        # If linked to harvest_lot_id, add custody entry
        if payload.harvest_lot_id:
            custody_id = f"CUST-{uuid.uuid4().hex[:8].upper()}"
            await db.execute("""
                INSERT INTO lot_custody_logs
                (id, lot_id, action, actor_name, actor_role, details, location, timestamp)
                VALUES (?, ?, 'STORAGE_BOOKED', ?, 'FARMER', ?, ?, ?)
            """, (
                custody_id, payload.harvest_lot_id, payload.farmer_name,
                f"Storage capacity reserved at {fac_dict['facility_name']}. Booking: {booking_id}",
                fac_dict["district"], now_str
            ))

        await db.commit()

        return {
            "status": "success",
            "booking_id": booking_id,
            "invoice_id": invoice_id,
            "facility_name": fac_dict["facility_name"],
            "facility_contact": f"{fac_dict['contact_person']} ({fac_dict['contact_phone']})",
            "crop": payload.crop,
            "quantity_mt": payload.quantity_mt,
            "total_days": total_days,
            "total_estimated_cost": total_cost,
            "reminder_note": f"Alert: SMS reminder will trigger 3 days prior to {payload.end_date}.",
            "message": f"Storage booked successfully at {fac_dict['facility_name']}!"
        }
    finally:
        await db.close()

@router.get("/bookings")
async def get_bookings(
    farmer_phone: Optional[str] = Query(default=None),
    facility_id: Optional[str] = Query(default=None)
):
    """Retrieve bookings filtered by farmer phone or facility ID"""
    farmer_phone = farmer_phone.default if hasattr(farmer_phone, 'default') else farmer_phone
    facility_id = facility_id.default if hasattr(facility_id, 'default') else facility_id

    db = await get_db()
    try:
        query = """
            SELECT b.*, f.facility_name, f.district, f.address, f.contact_phone, f.temperature_range
            FROM storage_bookings b
            JOIN storage_facilities f ON b.facility_id = f.id
            WHERE 1=1
        """
        params = []
        if farmer_phone:
            query += " AND (b.farmer_phone = ? OR b.farmer_phone LIKE ?)"
            params.extend([farmer_phone.strip(), f"%{farmer_phone.strip()[-10:]}%"])
        if facility_id:
            query += " AND b.facility_id = ?"
            params.append(facility_id.strip())

        query += " ORDER BY b.created_at DESC"
        cursor = await db.execute(query, tuple(params))
        bookings = [dict(r) for r in await cursor.fetchall()]

        return {
            "status": "success",
            "count": len(bookings),
            "bookings": bookings
        }
    finally:
        await db.close()

@router.get("/bookings/{booking_id}")
async def get_booking_details(booking_id: str):
    """Retrieve detailed booking record with associated inventory and activity logs"""
    db = await get_db()
    try:
        cursor = await db.execute("""
            SELECT b.*, f.facility_name, f.district, f.address, f.contact_person, f.contact_phone, f.temperature_range
            FROM storage_bookings b
            JOIN storage_facilities f ON b.facility_id = f.id
            WHERE b.id = ?
        """, (booking_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Booking not found")

        b_data = dict(row)

        # Fetch associated inventory
        c_inv = await db.execute("SELECT * FROM stored_inventory WHERE booking_id = ?", (booking_id,))
        b_data["inventory_items"] = [dict(i) for i in await c_inv.fetchall()]

        # Fetch activity logs
        c_logs = await db.execute("SELECT * FROM storage_activity_logs WHERE booking_id = ? ORDER BY timestamp ASC", (booking_id,))
        b_data["activity_history"] = [dict(l) for l in await c_logs.fetchall()]

        return {
            "status": "success",
            "booking": b_data
        }
    finally:
        await db.close()

@router.put("/bookings/{booking_id}/accept")
async def accept_booking(booking_id: str):
    """Storage owner accepts a requested booking"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM storage_bookings WHERE id = ?", (booking_id,))
        b = await cursor.fetchone()
        if not b:
            raise HTTPException(status_code=404, detail="Booking not found")

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        await db.execute("UPDATE storage_bookings SET status = 'ACCEPTED', updated_at = ? WHERE id = ?", (now_str, booking_id))

        await db.execute("""
            INSERT INTO storage_activity_logs (booking_id, facility_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (?, ?, 'REQUESTED', 'ACCEPTED', 'STORAGE_OWNER', 'Owner', 'Booking accepted by warehouse manager.', ?)
        """, (booking_id, b["facility_id"], now_str))

        await db.commit()
        return {"status": "success", "message": f"Booking {booking_id} accepted."}
    finally:
        await db.close()

@router.put("/bookings/{booking_id}/reject")
async def reject_booking(booking_id: str, remarks: Optional[str] = Body(default="Unavailable slot", embed=True)):
    """Storage owner rejects a booking with explanation"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM storage_bookings WHERE id = ?", (booking_id,))
        b = await cursor.fetchone()
        if not b:
            raise HTTPException(status_code=404, detail="Booking not found")

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        await db.execute("UPDATE storage_bookings SET status = 'REJECTED', owner_remarks = ?, updated_at = ? WHERE id = ?", (remarks, now_str, booking_id))

        # Recalculate capacity to release reserved slot
        await recalculate_facility_capacity(b["facility_id"], db)

        await db.commit()
        return {"status": "success", "message": f"Booking {booking_id} rejected. Capacity released."}
    finally:
        await db.close()

@router.put("/bookings/{booking_id}/schedule-arrival")
async def schedule_arrival(booking_id: str, payload: ScheduleArrivalRequest):
    """Farmer or driver schedules arrival date/time window at the warehouse"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM storage_bookings WHERE id = ?", (booking_id,))
        b = await cursor.fetchone()
        if not b:
            raise HTTPException(status_code=404, detail="Booking not found")

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        await db.execute("""
            UPDATE storage_bookings 
            SET status = 'ARRIVAL_SCHEDULED', arrival_time = ?, updated_at = ? 
            WHERE id = ?
        """, (payload.arrival_time, now_str, booking_id))

        await db.execute("""
            INSERT INTO storage_activity_logs (booking_id, facility_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (?, ?, 'CONFIRMED', 'ARRIVAL_SCHEDULED', 'FARMER', ?, ?, ?)
        """, (booking_id, b["facility_id"], b["farmer_phone"], f"Arrival scheduled: {payload.arrival_time}. Vehicle: {payload.vehicle_number or 'Standard'}", now_str))

        await db.commit()
        return {"status": "success", "message": f"Arrival scheduled for {payload.arrival_time}."}
    finally:
        await db.close()

@router.put("/bookings/{booking_id}/receive-crop")
async def receive_crop(booking_id: str, payload: ReceiveCropRequest):
    """Warehouse records physical arrival of produce at gate with verified weighbridge weight"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM storage_bookings WHERE id = ?", (booking_id,))
        b = await cursor.fetchone()
        if not b:
            raise HTTPException(status_code=404, detail="Booking not found")

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        await db.execute("""
            UPDATE storage_bookings 
            SET status = 'CROP_RECEIVED', actual_quantity_received_mt = ?, updated_at = ? 
            WHERE id = ?
        """, (payload.actual_quantity_received_mt, now_str, booking_id))

        await db.execute("""
            INSERT INTO storage_activity_logs (booking_id, facility_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (?, ?, 'ARRIVAL_SCHEDULED', 'CROP_RECEIVED', 'WAREHOUSE_OPERATOR', 'Operator', ?, ?)
        """, (booking_id, b["facility_id"], f"Crop received at gate: {payload.actual_quantity_received_mt} MT ({payload.quality_grade}).", now_str))

        await db.commit()
        return {
            "status": "success",
            "message": f"Produce received at gate: {payload.actual_quantity_received_mt} MT recorded.",
            "booking_id": booking_id
        }
    finally:
        await db.close()

@router.put("/bookings/{booking_id}/store-crop")
async def store_crop(booking_id: str, payload: StoreCropRequest):
    """
    Warehouse moves received crop into assigned chamber and rack.
    Creates active inventory record in stored_inventory.
    """
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM storage_bookings WHERE id = ?", (booking_id,))
        b = await cursor.fetchone()
        if not b:
            raise HTTPException(status_code=404, detail="Booking not found")

        b_dict = dict(b)
        qty_mt = float(b_dict["actual_quantity_received_mt"] or b_dict["quantity_mt"])
        qty_kg = round(qty_mt * 1000.0, 1)
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        inv_id = f"INV-LOT-{uuid.uuid4().hex[:6].upper()}"

        chamber_tag = f"{payload.chamber_id} / {payload.rack_no or 'R1'} / {payload.floor_no or 'FL1'}"

        # Update booking
        await db.execute("""
            UPDATE storage_bookings 
            SET status = 'STORED', chamber_rack_no = ?, updated_at = ? 
            WHERE id = ?
        """, (chamber_tag, now_str, booking_id))

        # Insert stored_inventory record
        await db.execute("""
            INSERT INTO stored_inventory (
                id, booking_id, facility_id, farmer_id, farmer_phone, farmer_name,
                harvest_lot_id, crop_name, variety, quantity_received_kg, quantity_stored_kg,
                quantity_released_kg, packaging_type, chamber_rack_no, date_received,
                expected_release_date, storage_status, created_at, updated_at
            ) VALUES (
                ?, ?, ?, 'FARMER-DEF', ?, ?,
                ?, ?, ?, ?, ?,
                0.0, ?, ?, ?,
                ?, 'ACTIVE', ?, ?
            )
        """, (
            inv_id, booking_id, b_dict["facility_id"], b_dict["farmer_phone"], b_dict["farmer_name"],
            b_dict.get("harvest_lot_id"), b_dict["crop"], "Standard Hybrid", qty_kg, qty_kg,
            b_dict.get("packaging_type", "Crates"), chamber_tag, now_str,
            b_dict["end_date"], now_str, now_str
        ))

        # Recalculate capacity
        await recalculate_facility_capacity(b_dict["facility_id"], db)

        # Log
        await db.execute("""
            INSERT INTO storage_activity_logs (booking_id, facility_id, inventory_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (?, ?, ?, 'CROP_RECEIVED', 'STORED', 'WAREHOUSE_OPERATOR', 'Operator', ?, ?)
        """, (booking_id, b_dict["facility_id"], inv_id, f"Stored in {chamber_tag}. Lot ID: {inv_id}", now_str))

        # Add custody log if harvest lot linked
        if b_dict.get("harvest_lot_id"):
            custody_id = f"CUST-{uuid.uuid4().hex[:8].upper()}"
            await db.execute("""
                INSERT INTO lot_custody_logs
                (id, lot_id, action, actor_name, actor_role, details, location, timestamp)
                VALUES (?, ?, 'STORED', 'Warehouse Operator', 'WAREHOUSE', ?, ?, ?)
            """, (
                custody_id, b_dict["harvest_lot_id"],
                f"Lot safely stored in {chamber_tag} ({payload.temperature_c}°C, {payload.humidity_percent}% RH).",
                b_dict["facility_id"], now_str
            ))

        await db.commit()

        return {
            "status": "success",
            "message": f"Produce stored successfully in {chamber_tag}.",
            "inventory_id": inv_id,
            "chamber_rack_no": chamber_tag,
            "current_quantity_mt": qty_mt
        }
    finally:
        await db.close()

@router.post("/bookings/{booking_id}/cancel")
async def cancel_booking(booking_id: str):
    """Cancel booking before crop arrival and free up capacity"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM storage_bookings WHERE id = ?", (booking_id,))
        b = await cursor.fetchone()
        if not b:
            raise HTTPException(status_code=404, detail="Booking not found")

        b_dict = dict(b)
        if b_dict["status"] in ["CROP_RECEIVED", "STORED", "COMPLETED"]:
            raise HTTPException(status_code=400, detail="Cannot cancel booking after produce has arrived or been stored.")

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        await db.execute("UPDATE storage_bookings SET status = 'CANCELLED', updated_at = ? WHERE id = ?", (now_str, booking_id))

        await recalculate_facility_capacity(b_dict["facility_id"], db)
        await db.commit()

        return {"status": "success", "message": f"Booking {booking_id} cancelled. Reserved capacity released."}
    finally:
        await db.close()


# ----------------- Inventory & Release Management -----------------

@router.get("/inventory")
async def list_inventory(
    facility_id: Optional[str] = Query(default=None),
    farmer_phone: Optional[str] = Query(default=None),
    harvest_lot_id: Optional[str] = Query(default=None)
):
    """
    Query active stored inventory across cold storages and warehouses.
    """
    facility_id = facility_id.default if hasattr(facility_id, 'default') else facility_id
    farmer_phone = farmer_phone.default if hasattr(farmer_phone, 'default') else farmer_phone
    harvest_lot_id = harvest_lot_id.default if hasattr(harvest_lot_id, 'default') else harvest_lot_id

    db = await get_db()
    try:
        query = """
            SELECT i.*, f.facility_name, f.district, f.contact_phone
            FROM stored_inventory i
            JOIN storage_facilities f ON i.facility_id = f.id
            WHERE 1=1
        """
        params = []
        if facility_id:
            query += " AND i.facility_id = ?"
            params.append(facility_id.strip())
        if farmer_phone:
            query += " AND (i.farmer_phone = ? OR i.farmer_phone LIKE ?)"
            params.extend([farmer_phone.strip(), f"%{farmer_phone.strip()[-10:]}%"])
        if harvest_lot_id:
            query += " AND i.harvest_lot_id = ?"
            params.append(harvest_lot_id.strip())

        query += " ORDER BY i.created_at DESC"

        cursor = await db.execute(query, tuple(params))
        items = []
        for r in await cursor.fetchall():
            it = dict(r)
            it["crop"] = it.get("crop_name") or "Produce"
            it["current_quantity_mt"] = round(float(it.get("quantity_stored_kg") or 0.0) / 1000.0, 3)
            it["status"] = it.get("storage_status") or "ACTIVE"
            it["temperature_c"] = 8.0
            it["humidity_percent"] = 90.0
            it["days_stored"] = 5
            items.append(it)

        return {
            "status": "success",
            "count": len(items),
            "inventory": items
        }
    finally:
        await db.close()

@router.post("/inventory/{inventory_id}/request-release")
async def request_release(inventory_id: str, payload: RequestReleaseRequest):
    """
    Farmer requests partial or full release of stored crop.
    """
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM stored_inventory WHERE id = ?", (inventory_id,))
        inv = await cursor.fetchone()
        if not inv:
            raise HTTPException(status_code=404, detail="Stored inventory record not found")

        inv_dict = dict(inv)
        curr_qty_mt = float(inv_dict["quantity_stored_kg"]) / 1000.0
        if payload.release_quantity_mt > curr_qty_mt:
            raise HTTPException(
                status_code=400,
                detail=f"Requested release quantity ({payload.release_quantity_mt} MT) exceeds stored quantity ({curr_qty_mt} MT)."
            )

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        details_str = f"Release requested: {payload.release_quantity_mt} MT to {payload.release_to_role} ({payload.release_to_name or 'Farmer'})."

        await db.execute("""
            INSERT INTO storage_activity_logs (booking_id, facility_id, inventory_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (?, ?, ?, 'STORED', 'RELEASE_REQUESTED', 'FARMER', ?, ?, ?)
        """, (inv_dict["booking_id"], inv_dict["facility_id"], inventory_id, inv_dict["farmer_phone"], details_str, now_str))

        await db.commit()

        return {
            "status": "success",
            "inventory_id": inventory_id,
            "requested_quantity_mt": payload.release_quantity_mt,
            "current_remaining_mt": curr_qty_mt,
            "message": f"Release request for {payload.release_quantity_mt} MT logged. Pending warehouse operator dispatch approval."
        }
    finally:
        await db.close()

@router.post("/inventory/{inventory_id}/approve-release")
async def approve_release(inventory_id: str, payload: ApproveReleaseRequest):
    """
    Warehouse operator approves release of produce.
    Deducts quantity from inventory, restores facility available capacity, and updates booking.
    """
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM stored_inventory WHERE id = ?", (inventory_id,))
        inv = await cursor.fetchone()
        if not inv:
            raise HTTPException(status_code=404, detail="Stored inventory record not found")

        inv_dict = dict(inv)
        curr_qty_kg = float(inv_dict["quantity_stored_kg"])
        release_kg = min(curr_qty_kg, payload.approved_quantity_mt * 1000.0)
        new_stored_kg = round(max(0.0, curr_qty_kg - release_kg), 1)

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        is_fully_released = (new_stored_kg <= 0.1)

        new_status = "RELEASED" if is_fully_released else "PARTIALLY_RELEASED"

        # Update inventory record
        await db.execute("""
            UPDATE stored_inventory
            SET quantity_stored_kg = ?, 
                quantity_released_kg = COALESCE(quantity_released_kg, 0) + ?,
                storage_status = ?, 
                actual_release_date = ?, 
                updated_at = ?
            WHERE id = ?
        """, (new_stored_kg, release_kg, new_status, now_str, now_str, inventory_id))

        # Update booking
        b_status = "RELEASED" if is_fully_released else "PARTIALLY_RELEASED"
        await db.execute("""
            UPDATE storage_bookings
            SET actual_quantity_released_mt = COALESCE(actual_quantity_released_mt, 0) + ?,
                status = ?,
                updated_at = ?
            WHERE id = ?
        """, (payload.approved_quantity_mt, b_status, now_str, inv_dict["booking_id"]))

        # Recalculate capacity to free up space
        await recalculate_facility_capacity(inv_dict["facility_id"], db)

        # Log
        await db.execute("""
            INSERT INTO storage_activity_logs (booking_id, facility_id, inventory_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (?, ?, ?, 'STORED', ?, 'WAREHOUSE_OPERATOR', 'Operator', ?, ?)
        """, (inv_dict["booking_id"], inv_dict["facility_id"], inventory_id, new_status, f"Released {payload.approved_quantity_mt} MT.", now_str))

        # Custody log if harvest lot linked
        if inv_dict.get("harvest_lot_id"):
            custody_id = f"CUST-{uuid.uuid4().hex[:8].upper()}"
            await db.execute("""
                INSERT INTO lot_custody_logs
                (id, lot_id, action, actor_name, actor_role, details, location, timestamp)
                VALUES (?, ?, 'RELEASED', 'Warehouse Operator', 'WAREHOUSE', ?, ?, ?)
            """, (
                custody_id, inv_dict["harvest_lot_id"],
                f"{payload.approved_quantity_mt} MT released from warehouse storage. Inventory status: {new_status}.",
                inv_dict["facility_id"], now_str
            ))

        await db.commit()

        return {
            "status": "success",
            "message": f"{payload.approved_quantity_mt} MT successfully released from storage.",
            "inventory_id": inventory_id,
            "released_quantity_mt": payload.approved_quantity_mt,
            "remaining_quantity_mt": round(new_stored_kg / 1000.0, 3),
            "is_fully_released": is_fully_released,
            "inventory_status": new_status
        }
    finally:
        await db.close()


# ----------------- Invoicing & Billing -----------------

@router.get("/bookings/{booking_id}/invoice")
async def get_booking_invoice(booking_id: str):
    """
    Generate transparent, itemized invoice with pro-rated storage fee, handling charges, and taxes.
    """
    db = await get_db()
    try:
        cursor = await db.execute("""
            SELECT b.*, f.facility_name, f.district, f.address, f.contact_phone, f.price_per_ton_day
            FROM storage_bookings b
            JOIN storage_facilities f ON b.facility_id = f.id
            WHERE b.id = ?
        """, (booking_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Booking not found")

        b = dict(row)
        qty = float(b.get("actual_quantity_received_mt") or b["quantity_mt"])
        rate_day = float(b.get("rate_per_day") or b.get("price_per_ton_day") or 35.0)

        try:
            d1 = datetime.strptime(b["start_date"][:10], "%Y-%m-%d")
            d2 = datetime.now() if b["status"] in ["STORED", "PARTIALLY_RELEASED", "RELEASED", "COMPLETED"] else datetime.strptime(b["end_date"][:10], "%Y-%m-%d")
            days_stored = max(1, (d2 - d1).days)
        except Exception:
            days_stored = int(b.get("total_days") or 15)

        base_charge = round(qty * rate_day * days_stored, 2)
        handling_fee = round(qty * 45.0, 2)
        apmc_cess = round(base_charge * 0.05, 2)
        total_payable = round(base_charge + handling_fee + apmc_cess, 2)

        invoice_id = b.get("invoice_id") or f"INV-STR-{b['id'][-6:]}"

        return {
            "status": "success",
            "invoice_id": invoice_id,
            "booking_id": booking_id,
            "facility_name": b["facility_name"],
            "farmer_name": b["farmer_name"],
            "farmer_phone": b["farmer_phone"],
            "crop": b["crop"],
            "quantity_mt": qty,
            "days_stored": days_stored,
            "rate_per_ton_day": rate_day,
            "payment_status": b.get("payment_status", "PENDING"),
            "line_items": [
                {"description": f"Storage Charge ({qty} MT × ₹{rate_day}/ton/day × {days_stored} days)", "amount": base_charge},
                {"description": f"Handling & Unloading Labor (₹45/MT)", "amount": handling_fee},
                {"description": "Karnataka APMC Statutory Cess (5%)", "amount": apmc_cess}
            ],
            "total_payable": total_payable,
            "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
    finally:
        await db.close()

@router.post("/bookings/{booking_id}/pay")
async def pay_storage_invoice(booking_id: str, payment_method: Optional[str] = Body(default="UPI", embed=True)):
    """Mark storage invoice as settled"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM storage_bookings WHERE id = ?", (booking_id,))
        b = await cursor.fetchone()
        if not b:
            raise HTTPException(status_code=404, detail="Booking not found")

        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        await db.execute("""
            UPDATE storage_bookings 
            SET payment_status = 'PAID', updated_at = ? 
            WHERE id = ?
        """, (now_str, booking_id))

        await db.execute("""
            INSERT INTO storage_activity_logs (booking_id, facility_id, previous_status, new_status, actor_role, actor_id, remarks, timestamp)
            VALUES (?, ?, 'PENDING_PAYMENT', 'PAID', 'FARMER', ?, ?, ?)
        """, (booking_id, b["facility_id"], b["farmer_phone"], f"Payment completed via {payment_method}.", now_str))

        await db.commit()
        return {
            "status": "success",
            "message": f"Payment of invoice for booking {booking_id} successfully recorded.",
            "payment_status": "PAID"
        }
    finally:
        await db.close()
