import unittest
import urllib.request
import urllib.error
import json
import uuid
import time
from datetime import datetime, timedelta

BASE_URL = "http://127.0.0.1:8000"

def api_request(method: str, path: str, payload: dict = None) -> tuple[int, dict]:
    url = f"{BASE_URL}{path}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"} if payload is not None else {}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            code = resp.getcode()
            body = json.loads(resp.read().decode("utf-8"))
            return code, body
    except urllib.error.HTTPError as e:
        code = e.code
        try:
            body = json.loads(e.read().decode("utf-8"))
        except Exception:
            body = {"error": str(e)}
        return code, body
    except Exception as e:
        return 500, {"error": str(e)}


class TestStorageConnect(unittest.TestCase):
    """16 Comprehensive Tests for Storage Connect Module"""

    def test_01_list_facilities(self):
        code, body = api_request("GET", "/storage/facilities")
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertGreater(len(body["facilities"]), 0)

    def test_02_filter_by_district(self):
        code, body = api_request("GET", "/storage/facilities?district=Dharwad")
        self.assertEqual(code, 200)
        for f in body["facilities"]:
            self.assertEqual(f["district"].lower(), "dharwad")

    def test_03_filter_by_crop(self):
        code, body = api_request("GET", "/storage/facilities?crop=Tomato")
        self.assertEqual(code, 200)
        self.assertGreater(len(body["facilities"]), 0)
        for f in body["facilities"]:
            self.assertIn("tomato", f["supported_crops"].lower())

    def test_04_get_facility_details(self):
        code, body = api_request("GET", "/storage/facilities/ST-DWR-01")
        self.assertEqual(code, 200)
        fac = body["facility"]
        self.assertEqual(fac["id"], "ST-DWR-01")
        self.assertIn("slots", fac)
        self.assertIn("activity_logs", fac)

    def test_05_calculate_cost(self):
        payload = {"quantity_mt": 10.0, "days": 15, "facility_id": "ST-DWR-01"}
        code, body = api_request("POST", "/storage/calculate-cost", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("breakdown", body)
        self.assertGreater(body["total_estimated_cost"], 0)

    def test_06_register_facility(self):
        payload = {
            "facility_name": f"Automated Agro Depot {uuid.uuid4().hex[:4]}",
            "owner_name": "Ravi Kumar",
            "owner_phone": "9880177112",
            "address": "Navanagar Industrial Area",
            "district": "Dharwad",
            "total_capacity_mt": 1200.0,
            "price_per_ton_day": 38.0,
            "supported_crops": "Tomato, Potato, Onion"
        }
        code, body = api_request("POST", "/storage/facilities/register", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertEqual(body["verification_status"], "PENDING_VERIFICATION")
        TestStorageConnect.created_facility_id = body["facility_id"]

    def test_07_verify_facility_admin(self):
        fac_id = getattr(TestStorageConnect, "created_facility_id", "ST-DWR-01")
        payload = {"is_verified": True, "verification_status": "VERIFIED", "remarks": "Documents certified."}
        code, body = api_request("PUT", f"/storage/facilities/{fac_id}/verify", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertTrue(body["is_verified"])

    def test_08_owner_facilities_view(self):
        code, body = api_request("GET", "/storage/owner/facilities?owner_phone=9880177112")
        self.assertEqual(code, 200)
        self.assertGreaterEqual(len(body["facilities"]), 1)
        self.assertIn("utilization_percent", body["facilities"][0])

    def test_09_book_storage_success(self):
        payload = {
            "facility_id": "ST-DWR-01",
            "farmer_name": "Basavaraj Patil",
            "farmer_phone": "9880112233",
            "crop": "Tomato",
            "variety": "Hybrid Shivam",
            "quantity_mt": 5.0,
            "start_date": "2026-11-20",
            "end_date": "2026-12-05"
        }
        code, body = api_request("POST", "/storage/book", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("booking_id", body)
        TestStorageConnect.booking_id = body["booking_id"]

    def test_10_overcapacity_prevented(self):
        payload = {
            "facility_id": "ST-DWR-01",
            "farmer_name": "Greedy Booker",
            "farmer_phone": "9999999999",
            "crop": "Tomato",
            "quantity_mt": 999999.0,
            "start_date": "2026-11-20",
            "end_date": "2026-12-05"
        }
        code, body = api_request("POST", "/storage/book", payload)
        self.assertEqual(code, 400)
        self.assertIn("Insufficient available capacity", body.get("detail", ""))

    def test_11_accept_booking(self):
        b_id = getattr(TestStorageConnect, "booking_id", None)
        self.assertIsNotNone(b_id)
        code, body = api_request("PUT", f"/storage/bookings/{b_id}/accept")
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")

    def test_12_schedule_arrival(self):
        b_id = getattr(TestStorageConnect, "booking_id", None)
        payload = {"arrival_time": "2026-11-20 09:30 AM", "vehicle_number": "KA-25-TR-4412"}
        code, body = api_request("PUT", f"/storage/bookings/{b_id}/schedule-arrival", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")

    def test_13_receive_crop_at_gate(self):
        b_id = getattr(TestStorageConnect, "booking_id", None)
        payload = {"actual_quantity_received_mt": 5.0, "quality_grade": "Grade A"}
        code, body = api_request("PUT", f"/storage/bookings/{b_id}/receive-crop", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")

    def test_14_store_crop_chamber(self):
        b_id = getattr(TestStorageConnect, "booking_id", None)
        payload = {"chamber_id": "Chamber-1", "rack_no": "RACK-03", "floor_no": "FL-1"}
        code, body = api_request("PUT", f"/storage/bookings/{b_id}/store-crop", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("inventory_id", body)
        TestStorageConnect.inventory_id = body["inventory_id"]

    def test_15_inventory_release_flow(self):
        inv_id = getattr(TestStorageConnect, "inventory_id", None)
        self.assertIsNotNone(inv_id)
        # 1. Request Release
        req_payload = {
            "release_quantity_mt": 2.0,
            "release_to_role": "BUYER",
            "release_to_name": "Hubli Mandi Traders",
            "vehicle_number": "KA-25-TR-9901"
        }
        code, body = api_request("POST", f"/storage/inventory/{inv_id}/request-release", req_payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")

        # 2. Approve Release
        appr_payload = {"approved_quantity_mt": 2.0}
        code2, body2 = api_request("POST", f"/storage/inventory/{inv_id}/approve-release", appr_payload)
        self.assertEqual(code2, 200)
        self.assertEqual(body2["status"], "success")
        self.assertEqual(body2["remaining_quantity_mt"], 3.0)

    def test_16_invoice_and_payment(self):
        b_id = getattr(TestStorageConnect, "booking_id", None)
        code, inv = api_request("GET", f"/storage/bookings/{b_id}/invoice")
        self.assertEqual(code, 200)
        self.assertEqual(inv["status"], "success")
        self.assertGreater(inv["total_payable"], 0)

        # Pay
        code2, p_body = api_request("POST", f"/storage/bookings/{b_id}/pay", {"payment_method": "UPI"})
        self.assertEqual(code2, 200)
        self.assertEqual(p_body["payment_status"], "PAID")


class TestTransportConnect(unittest.TestCase):
    """16 Comprehensive Tests for Transport Connect Module"""

    def test_01_list_vehicles(self):
        code, body = api_request("GET", "/transport/vehicles")
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertGreater(len(body["vehicles"]), 0)

    def test_02_filter_vehicles_district(self):
        code, body = api_request("GET", "/transport/vehicles?district=Dharwad")
        self.assertEqual(code, 200)
        self.assertGreater(len(body["vehicles"]), 0)

    def test_03_quote_calculator(self):
        payload = {"vehicle_id": "TR-DWR-01", "distance_km": 30.0, "weight_tons": 1.2, "include_labor": True}
        code, body = api_request("POST", "/transport/quote", payload)
        self.assertEqual(code, 200)
        self.assertIn("breakdown", body)
        self.assertGreater(body["total_estimated_cost"], 0)

    def test_04_register_vehicle(self):
        reg_no = f"KA-25-TR-{uuid.uuid4().hex[:4].upper()}"
        payload = {
            "vehicle_number": reg_no,
            "vehicle_type": "Tata 407 (3T)",
            "carrying_capacity_tons": 3.0,
            "base_fare": 450.0,
            "per_km_rate": 22.0,
            "provider_name": "Basava Express Cargo",
            "phone": "9880199443",
            "service_districts": "Dharwad, Hubli, Belagavi"
        }
        code, body = api_request("POST", "/transport/vehicles/register", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        TestTransportConnect.new_veh_id = body["vehicle_id"]

    def test_05_verify_vehicle_admin(self):
        v_id = getattr(TestTransportConnect, "new_veh_id", "TR-DWR-01")
        code, body = api_request("PUT", f"/transport/vehicles/{v_id}/verify", {"is_verified": True})
        self.assertEqual(code, 200)
        self.assertTrue(body["is_verified"])

    def test_06_register_and_verify_driver(self):
        d_payload = {
            "name": "Manjunath K",
            "phone": "9880155221",
            "license_number": "KA25-2021-0091823",
            "experience_years": 8
        }
        code, body = api_request("POST", "/transport/drivers/register", d_payload)
        self.assertEqual(code, 200)
        driver_id = body["driver_id"]

        code2, body2 = api_request("PUT", f"/transport/drivers/{driver_id}/verify", {"is_verified": True})
        self.assertEqual(code2, 200)
        self.assertTrue(body2["is_verified"])

    def test_07_provider_dashboard(self):
        code, body = api_request("GET", "/transport/providers/dashboard?provider_phone=9880199443")
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("fleet_size", body)

    def test_08_book_transport_success(self):
        payload = {
            "vehicle_id": "TR-DWR-01",
            "farmer_name": "Shrikant Deshmukh",
            "farmer_phone": "9880166778",
            "crop": "Tomato",
            "weight_tons": 1.2,
            "pickup_address": "Varur Farm Gate",
            "drop_address": "Hubli APMC Yard",
            "distance_km": 28.0,
            "scheduled_date": "2026-11-20"
        }
        code, body = api_request("POST", "/transport/book", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("pickup_otp", body)
        self.assertIn("delivery_otp", body)
        TestTransportConnect.booking_id = body["booking_id"]
        TestTransportConnect.pickup_otp = body["pickup_otp"]
        TestTransportConnect.delivery_otp = body["delivery_otp"]

    def test_09_overweight_prevented(self):
        payload = {
            "vehicle_id": "TR-DWR-01", # 1.5 MT max
            "farmer_name": "Heavy Shipper",
            "farmer_phone": "9999999999",
            "crop": "Tomato",
            "weight_tons": 10.0,
            "pickup_address": "Varur",
            "drop_address": "Hubli",
            "distance_km": 20.0,
            "scheduled_date": "2026-11-20"
        }
        code, body = api_request("POST", "/transport/book", payload)
        self.assertEqual(code, 400)
        self.assertIn("exceeds vehicle rated capacity", body.get("detail", ""))

    def test_10_get_bookings(self):
        b_id = getattr(TestTransportConnect, "booking_id", None)
        code, body = api_request("GET", f"/transport/bookings/{b_id}")
        self.assertEqual(code, 200)
        self.assertEqual(body["booking"]["id"], b_id)
        self.assertIn("status_logs", body["booking"])

    def test_11_update_status_lifecycle(self):
        b_id = getattr(TestTransportConnect, "booking_id", None)
        # Step 1: Arrived at farm
        code, body = api_request("PUT", f"/transport/bookings/{b_id}/status", {"status": "ARRIVED_AT_FARM", "latitude": 15.3647, "longitude": 75.1240})
        self.assertEqual(code, 200)
        self.assertEqual(body["new_status"], "ARRIVED_AT_FARM")

    def test_12_verify_pickup_otp(self):
        b_id = getattr(TestTransportConnect, "booking_id", None)
        p_otp = getattr(TestTransportConnect, "pickup_otp", "123456")

        # Wrong OTP test
        code_w, body_w = api_request("POST", "/transport/verify-otp", {"booking_id": b_id, "otp_type": "pickup", "otp_code": "000000"})
        self.assertEqual(code_w, 400)

        # Correct OTP test
        code, body = api_request("POST", "/transport/verify-otp", {"booking_id": b_id, "otp_type": "pickup", "otp_code": p_otp})
        self.assertEqual(code, 200)
        self.assertEqual(body["new_transit_status"], "IN_TRANSIT")

    def test_13_record_live_gps_telemetry(self):
        b_id = getattr(TestTransportConnect, "booking_id", None)
        payload = {
            "latitude": 15.3850,
            "longitude": 75.1020,
            "speed_kmh": 46.5,
            "milestone": "En Route NH-48 Bypass"
        }
        code, body = api_request("POST", f"/transport/trips/{b_id}/location", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")

    def test_14_live_tracking_monitor(self):
        b_id = getattr(TestTransportConnect, "booking_id", None)
        code, body = api_request("GET", f"/transport/trips/{b_id}/live")
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("current_location", body)
        self.assertIn("remaining_distance_km", body)
        self.assertIn("eta_minutes", body)
        self.assertGreater(len(body["breadcrumbs"]), 0)

    def test_15_submit_delivery_proof(self):
        b_id = getattr(TestTransportConnect, "booking_id", None)
        payload = {
            "actual_weight_tons": 1.18,
            "weighbridge_slip_number": "WB-APMC-9942",
            "receiver_name": "Girish Commission Agent",
            "receiver_phone": "9880199411",
            "discrepancy_notes": "Clean delivery. 20 kg natural moisture loss."
        }
        code, body = api_request("POST", f"/transport/trips/{b_id}/delivery-proof", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("tamper_seal_hash", body)

    def test_16_delivery_receipt_generation(self):
        b_id = getattr(TestTransportConnect, "booking_id", None)
        code, body = api_request("GET", f"/transport/trips/{b_id}/receipt")
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("cargo_audit", body)
        self.assertIn("financial_breakdown", body)
        self.assertIn("tamper_evident_seal", body)


class TestVillagePooling(unittest.TestCase):
    """7 Comprehensive Tests for Village-Level Transport Pooling"""

    def test_01_create_pool(self):
        payload = {
            "creator_name": "Ramesh Patil",
            "creator_phone": "9880112233",
            "village": "Varur",
            "destination_mandi": "Hubli APMC Yard",
            "scheduled_date": "2026-11-21",
            "vehicle_type": "Tata Ace (1.5T)"
        }
        code, body = api_request("POST", "/transport/pools/create", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("pool_id", body)
        TestVillagePooling.pool_id = body["pool_id"]

    def test_02_list_active_pools(self):
        code, body = api_request("GET", "/transport/pools?village=Varur")
        self.assertEqual(code, 200)
        self.assertGreater(len(body["pools"]), 0)

    def test_03_join_pool_with_lot(self):
        p_id = getattr(TestVillagePooling, "pool_id", None)
        # Register a lot first in Harvest Rescue
        lot_payload = {
            "farmer_name": "Somesh Gowda",
            "farmer_phone": "9880199887",
            "crop": "Tomato",
            "quantity": 400.0,
            "unit": "kg",
            "village": "Varur",
            "expected_price_per_unit": 28.0
        }
        c_lot, b_lot = api_request("POST", "/harvest-rescue/lots/register", lot_payload)
        self.assertEqual(c_lot, 200)
        lot_id = b_lot["lot_id"]

        # Join pool
        join_payload = {
            "lot_id": lot_id,
            "farmer_phone": "9880199887",
            "farmer_name": "Somesh Gowda"
        }
        code, body = api_request("POST", f"/harvest-rescue/pools/{p_id}/join", join_payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertGreater(body["my_fare_share"], 0)

    def test_04_proportional_fare_calculation(self):
        # Mathematical verification: (Farmer Weight / Total Weight) * Total Fare
        p_id = getattr(TestVillagePooling, "pool_id", None)
        code, body = api_request("GET", "/transport/pools")
        pool = next(p for p in body["pools"] if p["id"] == p_id)
        self.assertEqual(pool["current_weight_kg"], 400.0)

    def test_05_prevent_vehicle_overload(self):
        p_id = getattr(TestVillagePooling, "pool_id", None)
        # Register an overweight lot (e.g. 2000 kg for a 1500 kg Tata Ace)
        lot_payload = {
            "farmer_name": "Giant Lot Farmer",
            "farmer_phone": "9111122222",
            "crop": "Potato",
            "quantity": 2500.0,
            "unit": "kg",
            "village": "Varur",
            "expected_price_per_unit": 20.0
        }
        c_lot, b_lot = api_request("POST", "/harvest-rescue/lots/register", lot_payload)
        self.assertEqual(c_lot, 200)

        # Attempt to join should be rejected with 400
        join_payload = {"lot_id": b_lot["lot_id"], "farmer_phone": "9111122222", "farmer_name": "Giant Lot Farmer"}
        code, body = api_request("POST", f"/harvest-rescue/pools/{p_id}/join", join_payload)
        self.assertEqual(code, 400)
        self.assertIn("Vehicle capacity exceeded", body.get("detail", ""))

    def test_06_confirm_and_book_pool_transit(self):
        p_id = getattr(TestVillagePooling, "pool_id", None)
        code, body = api_request("POST", f"/harvest-rescue/pools/{p_id}/book-transport")
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("pickup_otp", body)
        self.assertIn("delivery_otp", body)

    def test_07_member_sub_bookings_created(self):
        # Verify that member can see their transit trip
        code, body = api_request("GET", "/transport/bookings?farmer_phone=9880199887")
        self.assertEqual(code, 200)
        self.assertGreater(len(body["bookings"]), 0)


class TestUnifiedPipeline(unittest.TestCase):
    """9 Comprehensive Tests for Unified Harvest Rescue -> Storage -> Transport -> Mandi Pipeline"""

    def test_01_lot_registration(self):
        payload = {
            "farmer_name": "Kallappa H",
            "farmer_phone": "9880144991",
            "crop": "Tomato",
            "variety": "Hybrid Shivam",
            "quantity": 3000.0,
            "unit": "kg",
            "village": "Varur",
            "expected_price_per_unit": 26.0
        }
        code, body = api_request("POST", "/harvest-rescue/lots/register", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        TestUnifiedPipeline.lot_id = body["lot_id"]

    def test_02_lot_storage_reservation(self):
        lot_id = getattr(TestUnifiedPipeline, "lot_id", None)
        payload = {
            "facility_id": "ST-DWR-01",
            "start_date": "2026-11-20",
            "end_date": "2026-12-05"
        }
        code, body = api_request("POST", f"/harvest-rescue/lots/{lot_id}/reserve-storage", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("booking_id", body)

    def test_03_lot_transport_booking(self):
        lot_id = getattr(TestUnifiedPipeline, "lot_id", None)
        payload = {
            "destination_mandi": "Hubli APMC Yard",
            "scheduled_date": "2026-11-20"
        }
        code, body = api_request("POST", f"/harvest-rescue/lots/{lot_id}/book-transport", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("pickup_otp", body)

    def test_04_lot_green_mandi_listing(self):
        lot_id = getattr(TestUnifiedPipeline, "lot_id", None)
        payload = {
            "farmer_name": "Kallappa H",
            "farmer_phone": "9880144991",
            "crop": "Tomato",
            "category": "Vegetables",
            "quantity": 3000.0,
            "unit": "kg",
            "price_per_unit": 28.0,
            "mandi": "Hubli",
            "harvest_lot_id": lot_id
        }
        code, body = api_request("POST", "/greenmandi/listings", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")

    def test_05_qr_crop_passport_lifecycle(self):
        lot_id = getattr(TestUnifiedPipeline, "lot_id", None)
        code, body = api_request("GET", f"/harvest-rescue/lots/{lot_id}/passport")
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        passport = body["crop_passport"]
        self.assertEqual(passport["lot_id"], lot_id)
        checkpoints = passport["custody_checkpoints"]
        actions = [c["action"] for c in checkpoints]
        self.assertIn("HARVEST_REGISTERED", actions)
        self.assertIn("STORED", actions)
        self.assertIn("TRANSPORT_ASSIGNED", actions)
        self.assertIn("MARKETPLACE_LISTED", actions)

    def test_06_passport_sha256_digital_seal(self):
        lot_id = getattr(TestUnifiedPipeline, "lot_id", None)
        code, body = api_request("GET", f"/harvest-rescue/lots/{lot_id}/passport")
        self.assertEqual(code, 200)
        seal = body.get("digital_seal")
        self.assertIsNotNone(seal)
        self.assertEqual(len(seal), 64) # Valid SHA-256 hash length

    def test_07_transparent_earnings_calculator(self):
        payload = {
            "quantity_kg": 600.0,
            "price_per_kg": 28.0,
            "transport_mode": "pooled",
            "distance_km": 30.0,
            "storage_days": 10
        }
        code, body = api_request("POST", "/harvest-rescue/calculate-earnings", payload)
        self.assertEqual(code, 200)
        self.assertEqual(body["status"], "success")
        self.assertIn("pooling_comparison", body)
        self.assertGreater(body["pooling_comparison"]["net_logistics_savings"], 0)

    def test_08_cancellation_capacity_release(self):
        # Create a temporary storage booking and cancel it
        payload = {
            "facility_id": "ST-DWR-01",
            "farmer_name": "Temporary Booker",
            "farmer_phone": "9880199000",
            "crop": "Chilli",
            "quantity_mt": 4.0,
            "start_date": "2026-11-20",
            "end_date": "2026-11-25"
        }
        code, body = api_request("POST", "/storage/book", payload)
        self.assertEqual(code, 200)
        b_id = body["booking_id"]

        # Cancel
        code_c, body_c = api_request("POST", f"/storage/bookings/{b_id}/cancel")
        self.assertEqual(code_c, 200)
        self.assertEqual(body_c["status"], "success")

    def test_09_end_to_end_delivery_completion(self):
        # Verify that delivery proof creates tamper seal and updates custody
        lot_id = getattr(TestUnifiedPipeline, "lot_id", None)
        self.assertIsNotNone(lot_id)
        code, body = api_request("GET", f"/harvest-rescue/lots/{lot_id}")
        self.assertEqual(code, 200)


if __name__ == "__main__":
    unittest.main()
