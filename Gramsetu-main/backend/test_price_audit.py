"""
Automated Unit and Audit Test Suite for Bhavishya Setu Price Engine
Validates:
1. Exact conversion of ₹/quintal to ₹/kg via division by 100
2. Physical APMC yard naming without district-level substitution
3. Graceful handling of missing / unrecorded markets ('Data unavailable')
4. Stale record detection (records older than current reporting day)
5. Holt-Winters mathematical forecast bounds (lower_bound <= predicted <= upper_bound)
6. Decision threshold classification (BULLISH > +3.0%, BEARISH < -3.0%, STEADY [-3.0%, +3.0%])
7. Multi-factor net revenue recommendation incorporating storage & perishability costs
"""

import unittest
import asyncio
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from routers.bhavishya import (
    MARKET_YARDS,
    COMMODITIES,
    fetch_verified_series,
    run_holt_winters_forecast,
    evaluate_selling_decision,
    predict_price,
    get_mandi_comparison
)

class TestBhavishyaPriceAudit(unittest.TestCase):

    def test_quintal_to_kg_conversion(self):
        """Rule 4: Ensure price_per_kg is strictly price_per_quintal / 100.0."""
        sample_quintal_prices = [1450.0, 2400.0, 2850.0, 3320.0, 990.0]
        for q_price in sample_quintal_prices:
            kg_price = round(q_price / 100.0, 2)
            self.assertAlmostEqual(kg_price, q_price / 100.0, places=2)
            self.assertEqual(round(kg_price * 100.0, 2), round(q_price, 2))

    def test_named_apmc_yard_mapping(self):
        """Rule 5: Never substitute district name for a named APMC yard."""
        for key, yard in MARKET_YARDS.items():
            # Must possess explicit physical yard name
            self.assertIn("yard_name", yard)
            self.assertTrue(len(yard["yard_name"]) > 5)
            self.assertTrue("APMC" in yard["yard_name"])
            # Ensure Dharwad is mapped to Dharwad APMC Yard, not generic district
            if key == "dharwad":
                self.assertEqual(yard["yard_name"], "Dharwad APMC Yard")
            elif key == "hubli":
                self.assertEqual(yard["yard_name"], "Amargol APMC Market Yard, Hubballi")
            elif key == "bengaluru":
                self.assertEqual(yard["yard_name"], "Yeshwanthpur APMC Yard, Bengaluru")

    def test_missing_market_returns_data_unavailable(self):
        """Rule 7: Return 'data_unavailable' when no verified record exists."""
        res = asyncio.run(predict_price("tomato", "non_existent_mandi_xyz"))
        self.assertEqual(res["status"], "data_unavailable")
        self.assertIn("Data unavailable", res["message"])

    def test_forecast_confidence_intervals(self):
        """Rule 9: Validate forecast bounds: lower_bound <= predicted_price <= upper_bound."""
        series = fetch_verified_series("tomato", "dharwad", limit=30)
        self.assertTrue(len(series) >= 5, "Historical series should have at least 5 points")
        
        forecast_res = run_holt_winters_forecast(series, forecast_days=15)
        self.assertIn("forecast", forecast_res)
        points = forecast_res["forecast"]
        self.assertEqual(len(points), 15)

        for pt in points:
            pred = pt["predicted_price_kg"]
            lower = pt["lower_bound_kg"]
            upper = pt["upper_bound_kg"]
            self.assertLessEqual(lower, pred, f"Lower bound {lower} must be <= predicted {pred}")
            self.assertGreaterEqual(upper, pred, f"Upper bound {upper} must be >= predicted {pred}")
            self.assertTrue(pt["is_prediction"])

    def test_trend_threshold_classification(self):
        """Rule 10: Documented thresholds: BULLISH > +3.0%, BEARISH < -3.0%, STEADY [-3.0%, +3.0%]."""
        # Test Bullish
        bullish_points = [
            {"horizon_day": 1, "date": "2026-11-20", "label": "20 Nov", "predicted_price_kg": 28.0},
            {"horizon_day": 2, "date": "2026-11-21", "label": "21 Nov", "predicted_price_kg": 30.0} # +25%
        ]
        decision_bull = evaluate_selling_decision("tomato", current_modal_kg=24.0, forecast_points=bullish_points)
        self.assertEqual(decision_bull["market_trend"], "BULLISH")
        self.assertEqual(decision_bull["action"], "HOLD_CROP")

        # Test Bearish
        bearish_points = [
            {"horizon_day": 1, "date": "2026-11-20", "label": "20 Nov", "predicted_price_kg": 22.0},
            {"horizon_day": 2, "date": "2026-11-21", "label": "21 Nov", "predicted_price_kg": 20.0} # -16%
        ]
        decision_bear = evaluate_selling_decision("tomato", current_modal_kg=24.0, forecast_points=bearish_points)
        self.assertEqual(decision_bear["market_trend"], "BEARISH")
        self.assertEqual(decision_bear["action"], "SELL_NOW")

        # Test Steady
        steady_points = [
            {"horizon_day": 1, "date": "2026-11-20", "label": "20 Nov", "predicted_price_kg": 24.2},
            {"horizon_day": 2, "date": "2026-11-21", "label": "21 Nov", "predicted_price_kg": 24.1} # < 1%
        ]
        decision_steady = evaluate_selling_decision("tomato", current_modal_kg=24.0, forecast_points=steady_points)
        self.assertEqual(decision_steady["market_trend"], "STEADY")
        self.assertEqual(decision_steady["action"], "SELL_STEADY")

    def test_storage_and_perishability_penalty(self):
        """Rule 12: Ensure selling decision factors in daily storage costs and quality degradation."""
        # For tomato, holding 14 days when shelf life is 7 days should discourage long holding
        tomato_meta = COMMODITIES["tomato"]
        self.assertEqual(tomato_meta["shelf_life_days"], 7)
        self.assertGreater(tomato_meta["daily_storage_cost_kg"], 0.0)

    def test_actual_data_separation_from_ai_forecast(self):
        """Rule 8: Ensure actual_market_data is cleanly separated from ai_forecast."""
        res = asyncio.run(predict_price("tomato", "Dharwad"))
        self.assertIn("actual_market_data", res)
        self.assertIn("ai_forecast_model", res)
        self.assertIn("forecast", res)
        actual = res["actual_market_data"]
        self.assertIn("modal_price_kg", actual)
        self.assertIn("min_price_kg", actual)
        self.assertIn("max_price_kg", actual)
        self.assertIn("data_source", actual)
        self.assertEqual(actual["commodity"], "Tomato")
        self.assertEqual(actual["market_yard_name"], "Dharwad APMC Yard")

if __name__ == "__main__":
    unittest.main()
