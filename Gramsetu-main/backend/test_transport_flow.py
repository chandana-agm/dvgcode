import asyncio
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from database import init_db, get_db
import routers.transport as transport

async def test():
    await init_db()
    print("Testing Transport Connect Booking Flow...")

    # 1. Fetch available vehicles
    v_res = await transport.list_vehicles()
    assert len(v_res["vehicles"]) > 0
    veh = v_res["vehicles"][0]
    print(f"  [1] Vehicle selected: {veh['vehicle_type']} ({veh['vehicle_number']})")

    # 2. Book transit
    req = transport.CreateTransportBookingRequest(
        vehicle_id=veh["id"],
        farmer_name="Basavaraj Patil",
        farmer_phone="9880011223",
        crop="Potato 50 Bags",
        weight_tons=1.2,
        pickup_address="Farm Gate, Varur, Hubli Taluk",
        drop_address="Hubli APMC Yard Gate 2",
        distance_km=28.0,
        scheduled_date="2026-11-15",
        notes="Deliver before noon"
    )
    b_res = await transport.book_transport(req)
    booking_id = b_res["booking_id"]
    pickup_otp = b_res["pickup_otp"]
    delivery_otp = b_res["delivery_otp"]
    print(f"  [2] Booking created: {booking_id}, Pickup OTP: {pickup_otp}, Delivery OTP: {delivery_otp}")
    assert b_res["status"] == "success"

    # 3. Retrieve "My Transit Trips"
    trips_res = await transport.get_farmer_bookings(farmer_phone="9880011223")
    print(f"  [3] Retrieved {trips_res['count']} trips for farmer")
    assert trips_res["count"] > 0
    
    # Locate our newly created trip
    found_trip = next((t for t in trips_res["bookings"] if t["id"] == booking_id), None)
    assert found_trip is not None, "Created trip must be in My Transit Trips!"
    assert found_trip["pickup_address"] == "Farm Gate, Varur, Hubli Taluk"
    assert found_trip["drop_address"] == "Hubli APMC Yard Gate 2"
    assert found_trip["status"] == "ASSIGNED"
    assert found_trip["pickup_otp"] == pickup_otp
    assert found_trip["delivery_otp"] == delivery_otp
    print(f"  [4] Found trip verified: Route={found_trip['pickup_address']} -> {found_trip['drop_address']}, Fare=Rs.{found_trip['estimated_fare']}")

    # 4. Cancel the trip
    c_res = await transport.cancel_transport_booking(booking_id)
    assert c_res["status"] == "success"
    print(f"  [5] Trip cancelled successfully: {c_res['message']}")

    # 5. Verify status is CANCELLED in database
    trips_after = await transport.get_farmer_bookings(farmer_phone="9880011223")
    cancelled_trip = next((t for t in trips_after["bookings"] if t["id"] == booking_id), None)
    assert cancelled_trip["status"] == "CANCELLED"
    print(f"  [6] Verified CANCELLED status in My Transit Trips: {cancelled_trip['status']}")

    print("\nALL TRANSPORT CONNECT TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    asyncio.run(test())
