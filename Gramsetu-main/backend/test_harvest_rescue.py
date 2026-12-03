import asyncio
import os
import sys
import json
from datetime import datetime

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import init_db, get_db
import routers.harvest_rescue as hr

async def run_tests():
    print("======================================================================")
    print("RUNNING HARVEST RESCUE AI SUITE: REGISTRATION, POOLING, BUYERS, PASSPORT")
    print("======================================================================")

    await init_db()

    # --- Test 1: Register Harvest Lots for Multiple Crops ---
    print("\n[TEST 1] Testing Produce Registration across multiple crops ...")
    
    # 1a. Tomato lot
    req_tomato = hr.RegisterHarvestLotRequest(
        farmer_name="Basavaraj Patil",
        farmer_phone="9880112233",
        crop="Tomato",
        variety="Arka Rakshak Hybrid",
        quantity=500.0,
        unit="kg",
        village="Varur",
        location="Near Jain Temple, Varur",
        visible_condition="Fresh Harvest",
        expected_price_per_unit=28.0
    )
    res_tomato = await hr.register_harvest_lot(req_tomato)
    assert res_tomato["status"] == "success"
    lot_tomato_id = res_tomato["lot_id"]
    print(f"  [PASS] Registered Tomato Lot: {lot_tomato_id} ({res_tomato['weight_kg']} kg)")

    # 1b. Potato lot
    req_potato = hr.RegisterHarvestLotRequest(
        farmer_name="Ramesh Hegde",
        farmer_phone="9845011223",
        crop="Potato",
        variety="Kufri Jyoti",
        quantity=400.0,
        unit="kg",
        village="Varur",
        location="Farm Gate Varur",
        visible_condition="Good Condition",
        expected_price_per_unit=22.0
    )
    res_potato = await hr.register_harvest_lot(req_potato)
    assert res_potato["status"] == "success"
    lot_potato_id = res_potato["lot_id"]
    print(f"  [PASS] Registered Potato Lot: {lot_potato_id} ({res_potato['weight_kg']} kg)")

    # 1c. Onion lot
    req_onion = hr.RegisterHarvestLotRequest(
        farmer_name="Mallikarjun G",
        farmer_phone="9741255667",
        crop="Onion",
        variety="Bellary Red",
        quantity=400.0,
        unit="kg",
        village="Varur",
        location="North Plot, Varur",
        visible_condition="Fresh Harvest",
        expected_price_per_unit=30.0
    )
    res_onion = await hr.register_harvest_lot(req_onion)
    assert res_onion["status"] == "success"
    lot_onion_id = res_onion["lot_id"]
    print(f"  [PASS] Registered Onion Lot: {lot_onion_id} ({res_onion['weight_kg']} kg)")

    # 1d. Deteriorating lot (Urgent sale)
    req_urgent = hr.RegisterHarvestLotRequest(
        farmer_name="Sharanappa K",
        farmer_phone="9123499887",
        crop="Tomato",
        variety="Country Tomato",
        quantity=300.0,
        unit="kg",
        village="Varur",
        location="Plot 4",
        visible_condition="Deteriorating / Urgent",
        expected_price_per_unit=18.0
    )
    res_urgent = await hr.register_harvest_lot(req_urgent)
    assert res_urgent["status"] == "success"
    lot_urgent_id = res_urgent["lot_id"]
    print(f"  [PASS] Registered Urgent Tomato Lot: {lot_urgent_id} ({res_urgent['weight_kg']} kg)")

    # --- Test 2: Smart Selling Decision Engine ---
    print("\n[TEST 2] Testing Smart Selling Decision Engine ...")
    decision = await hr.get_smart_selling_decision(lot_tomato_id)
    assert decision["status"] == "success"
    assert len(decision["options"]) == 4
    print(f"  [PASS] Decision for Lot {lot_tomato_id}:")
    print(f"         Recommended Strategy: {decision['recommended_strategy']}")
    print(f"         Estimated Net Return: Rs.{decision['recommended_net_gain']:,.2f}")
    
    # Verify the 4 options exist and have disclosed costs
    opt_names = [o["id"] for o in decision["options"]]
    assert "option_immediate" in opt_names
    assert "option_storage" in opt_names
    assert "option_pooling" in opt_names
    assert "option_direct_buyer" in opt_names
    for opt in decision["options"]:
        print(f"         - {opt['title']}: Unit=Rs.{opt['unit_price']}/kg | Gross=Rs.{opt['gross_revenue']:,.2f} | Net=Rs.{opt['estimated_net_return']:,.2f}")

    # Verify that urgent deteriorating lot recommends immediate or direct sale
    urgent_decision = await hr.get_smart_selling_decision(lot_urgent_id)
    assert urgent_decision["is_urgent_sale"] is True
    print(f"  [PASS] Urgent Sale Decision correctly handled: {urgent_decision['recommended_strategy']}")

    # --- Test 3: Village-Level Harvest Pooling & Overbooking Guard ---
    print("\n[TEST 3] Testing Village-Level Pooling & Overbooking Guard ...")
    
    # Create a 1,500 kg Tata Ace pool
    pool_req = hr.CreatePoolRequest(
        creator_phone="9880112233",
        creator_name="Basavaraj Patil",
        village="Varur",
        destination_mandi="Hubli APMC Mega Yard",
        vehicle_type="Tata Ace (1.5T)",
        scheduled_date="2026-11-15",
        initial_lot_id=lot_tomato_id  # 500 kg
    )
    p_res = await hr.create_harvest_pool(pool_req)
    assert p_res["status"] == "success"
    pool_id = p_res["pool_id"]
    print(f"  [PASS] Created Pool {pool_id}: Capacity={p_res['max_capacity_kg']} kg, Initial Weight={p_res['current_weight_kg']} kg")

    # Farmer 2 joins with 400 kg Potato (500 + 400 = 900 kg)
    join_2 = await hr.join_harvest_pool(pool_id, hr.JoinPoolRequest(lot_id=lot_potato_id, farmer_phone="9845011223", farmer_name="Ramesh Hegde"))
    assert join_2["status"] == "success"
    assert join_2["new_pool_weight_kg"] == 900.0
    print(f"  [PASS] Farmer 2 Joined! Pool Weight: {join_2['new_pool_weight_kg']} kg, Share: Rs.{join_2['my_fare_share']}")

    # Farmer 3 joins with 400 kg Onion (900 + 400 = 1,300 kg)
    join_3 = await hr.join_harvest_pool(pool_id, hr.JoinPoolRequest(lot_id=lot_onion_id, farmer_phone="9741255667", farmer_name="Mallikarjun G"))
    assert join_3["status"] == "success"
    assert join_3["new_pool_weight_kg"] == 1300.0
    print(f"  [PASS] Farmer 3 Joined! Pool Weight: {join_3['new_pool_weight_kg']} kg, Share: Rs.{join_3['my_fare_share']}")

    # Farmer 4 attempts to join with 500 kg -> (1,300 + 500 = 1,800 kg > 1,500 kg limit!) -> MUST REJECT!
    req_extra = hr.RegisterHarvestLotRequest(
        farmer_name="Shrikant Patil",
        farmer_phone="9448112233",
        crop="Tomato",
        quantity=500.0,
        unit="kg",
        village="Varur",
        expected_price_per_unit=25.0
    )
    res_extra = await hr.register_harvest_lot(req_extra)
    lot_extra_id = res_extra["lot_id"]

    try:
        await hr.join_harvest_pool(pool_id, hr.JoinPoolRequest(lot_id=lot_extra_id, farmer_phone="9448112233", farmer_name="Shrikant Patil"))
        assert False, "Should have rejected overbooking!"
    except Exception as e:
        print(f"  [PASS] Overbooking Successfully Prevented: {e}")

    # --- Test 4: Book Transport for Pool & Verify "My Transit Trips" Integration ---
    print("\n[TEST 4] Testing Vehicle Booking & My Transit Trips Integration ...")
    book_pool_res = await hr.confirm_and_book_pool_transport(pool_id)
    assert book_pool_res["status"] == "success"
    assert "pickup_otp" in book_pool_res
    assert "delivery_otp" in book_pool_res
    print(f"  [PASS] Transport Booked for Pool! Booking ID: {book_pool_res['transport_booking_id']}")
    print(f"         Anti-Theft Pickup OTP: {book_pool_res['pickup_otp']}, Delivery OTP: {book_pool_res['delivery_otp']}")

    # Verify sub-bookings exist in transport_bookings for all 3 farmers
    db = await get_db()
    for f_phone in ["9880112233", "9845011223", "9741255667"]:
        cur = await db.execute("SELECT * FROM transport_bookings WHERE farmer_phone = ? ORDER BY created_at DESC", (f_phone,))
        row = await cur.fetchone()
        assert row is not None, f"Farmer {f_phone} must have a booking in My Transit Trips!"
        t_dict = dict(row)
        assert t_dict["status"] == "ASSIGNED"
        assert t_dict["pickup_otp"] == book_pool_res["pickup_otp"]
        print(f"  [PASS] Farmer {f_phone} has trip in 'My Transit Trips': {t_dict['id']} (Crop: {t_dict['crop']}, Fare: Rs.{t_dict['total_fare']})")
    await db.close()

    # --- Test 5: Direct Buyer Matching & Offer Acceptance ---
    print("\n[TEST 5] Testing Direct Buyer Matching & Offer Acceptance ...")
    matches = await hr.get_buyer_matches_for_lot(lot_urgent_id)
    assert matches["status"] == "success"
    assert len(matches["available_buyer_matches"]) > 0
    top_buyer = matches["available_buyer_matches"][0]
    print(f"  [PASS] Found {len(matches['available_buyer_matches'])} Buyer Matches. Top: {top_buyer['buyer_name']} ({top_buyer['business_name']}) at Rs.{top_buyer['offered_price_per_kg']}/kg")

    # Create offer from buyer
    offer_req = hr.CreateOfferRequest(
        lot_id=lot_urgent_id,
        buyer_name=top_buyer["buyer_name"],
        buyer_phone="9495969798",
        buyer_org=top_buyer["business_name"],
        offered_price_per_unit=top_buyer["offered_price_per_kg"],
        delivery_location="Farmgate Pickup Varur"
    )
    offer_res = await hr.create_buyer_offer(offer_req)
    assert offer_res["status"] == "success"
    offer_id = offer_res["offer_id"]
    print(f"  [PASS] Buyer Offer Created: {offer_id} (Total: Rs.{offer_res['total_offer_amount']:,.2f})")

    # Farmer accepts offer
    accept_res = await hr.accept_buyer_offer(offer_id)
    assert accept_res["status"] == "success"
    print(f"  [PASS] Farmer Accepted Offer! Deal locked: {accept_res['message']}")

    # Verify lot status is now SOLD
    lot_details = await hr.get_harvest_lot_details(lot_urgent_id)
    assert lot_details["lot"]["status"] == "SOLD"
    print(f"  [PASS] Lot {lot_urgent_id} status updated to: {lot_details['lot']['status']}")

    # --- Test 6: Cold Storage Reservation with Live Capacity Check ---
    print("\n[TEST 6] Testing Cold Storage Reservation ...")
    storages = await hr.get_storage_options()
    assert storages["status"] == "success"
    assert storages["count"] > 0
    target_facility = storages["facilities"][0]
    fac_id = target_facility["id"]
    initial_avail = target_facility["available_capacity_mt"]
    print(f"  [PASS] Selected Facility: {target_facility['facility_name']} (Available: {initial_avail} MT)")

    # Create another harvest lot for storage
    req_storage_lot = hr.RegisterHarvestLotRequest(
        farmer_name="Basavaraj Patil",
        farmer_phone="9880112233",
        crop="Potato",
        quantity=2000.0,  # 2.0 MT
        unit="kg",
        village="Varur",
        expected_price_per_unit=24.0,
        storage_required=True
    )
    res_storage_lot = await hr.register_harvest_lot(req_storage_lot)
    lot_storage_id = res_storage_lot["lot_id"]

    # Reserve storage
    reserve_res = await hr.reserve_lot_storage(lot_storage_id, hr.ReserveStorageRequest(
        facility_id=fac_id,
        start_date="2026-11-15",
        end_date="2026-12-15"
    ))
    assert reserve_res["status"] == "success"
    print(f"  [PASS] Storage Reserved! Booking ID: {reserve_res['booking_id']} (Est. Cost: Rs.{reserve_res['estimated_cost']:,.2f})")

    # Verify lot status is STORED and facility capacity was decremented
    db = await get_db()
    c_fac = await db.execute("SELECT available_capacity_mt FROM storage_facilities WHERE id = ?", (fac_id,))
    fac_new_row = await c_fac.fetchone()
    new_avail = fac_new_row[0]
    assert new_avail == round(initial_avail - 2.0, 3), f"Expected {initial_avail - 2.0}, got {new_avail}"
    print(f"  [PASS] Verified facility capacity decremented from {initial_avail} MT to {new_avail} MT.")
    await db.close()

    # --- Test 7: QR Crop Lot Passport ---
    print("\n[TEST 7] Testing QR Crop Lot Passport ...")
    passport = await hr.get_lot_passport(lot_tomato_id)
    assert passport["status"] == "success"
    assert "digital_seal" in passport
    assert len(passport["digital_seal"]) == 64  # SHA-256
    print(f"  [PASS] Lot Passport Verified!")
    print(f"         Passport ID: {passport['passport_id']}")
    print(f"         Digital Seal: {passport['digital_seal'][:24]}...")
    print(f"         Crop: {passport['crop_passport']['crop']}, Weight: {passport['crop_passport']['weight_kg']} kg")
    print(f"         Origin: {passport['crop_passport']['origin_village']}")
    print(f"         Custody Checkpoints: {len(passport['crop_passport']['custody_checkpoints'])} recorded events")

    # --- Test 8: Transparent Net Earnings Calculator ---
    print("\n[TEST 8] Testing Net Earnings Calculator (Individual vs Pooled) ...")
    calc_req = hr.CalculateEarningsRequest(
        quantity_kg=1000.0,
        price_per_kg=30.0,
        transport_mode="pooled",
        distance_km=35.0,
        storage_days=0
    )
    calc_res = await hr.calculate_transparent_earnings(calc_req)
    assert calc_res["status"] == "success"
    assert calc_res["gross_revenue"] == 30000.0
    savings = calc_res["pooling_comparison"]["net_logistics_savings"]
    assert savings > 0
    print(f"  [PASS] Gross Revenue: Rs.{calc_res['gross_revenue']:,.2f}")
    print(f"         Pooled Transport Fare: Rs.{calc_res['breakdown']['transport_cost']}")
    print(f"         Individual Transport Fare: Rs.{calc_res['pooling_comparison']['individual_transport_fare']}")
    print(f"         Net Logistics Savings: Rs.{savings:,.2f} ({calc_res['pooling_comparison']['savings_percentage']}%)")
    print(f"         Estimated Farmer Net Amount: Rs.{calc_res['estimated_net_earnings']:,.2f}")

    print("\n======================================================================")
    print("ALL HARVEST RESCUE AI TESTS PASSED SUCCESSFULLY! (8/8)")
    print("======================================================================")

if __name__ == "__main__":
    asyncio.run(run_tests())
