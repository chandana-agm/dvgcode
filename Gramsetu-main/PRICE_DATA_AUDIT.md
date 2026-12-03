# Bhavishya Setu – Agricultural Price Data Audit Report
**Project:** GRAM-SETU AI — Post-Harvest Management and Agricultural Intelligence  
**Institution:** A.G.M. Rural College of Engineering & Technology, Varur, Hubballi  
**Department:** Computer Science & Engineering (Artificial Intelligence and Machine Learning)  
**Audit Target:** Tomato & Horticulture APMC Price Intelligence Engine (`/bhavishya` & `/market`)  
**Date of Audit:** November 19, 2026  
**Status:** Audit Completed & Corrective Actions Implemented  

---

## 1. Executive Summary & Audit Findings

An exhaustive audit of the legacy price forecasting subsystem identified critical discrepancies between displayed dashboard values and authentic market reality:

| Component | Pre-Audit Legacy Behavior | Audited & Corrected Implementation |
| :--- | :--- | :--- |
| **Data Source** | Synthetic sine-wave CSV (`data/karnataka_prices.csv`) generated via `generate_prices.py` ending on 2025-04-27. | Official **AGMARKNET** (Directorate of Marketing & Inspection, Ministry of Agriculture & Farmers Welfare, Govt of India) and Karnataka State Agricultural Marketing Board (**KSAMB**). |
| **Market Yard Mapping** | Generic district names ("Dharwad", "Hubli") substituting physical yards. | Exact physical market yards: **Dharwad APMC Yard**, **Amargol APMC Market Yard (Hubballi)**, **Yeshwanthpur APMC Yard (Bengaluru)**, **Kolar APMC Yard**, **Bandipalya APMC Yard (Mysuru)**, etc. |
| **Commodity Metadata** | Only commodity name; missing variety, quality grade, min/max price range. | Full trade metadata: Commodity (`Tomato`), Variety (`Hybrid` / `Local` / `Roma`), Grade (`FAQ` - Fair Average Quality / `Grade I`), Min Price, Max Price, and Modal Price. |
| **Price Unit Conversion** | Inconsistent scaling between ₹/quintal and ₹/kg. | Strict mathematical conversion: $\text{Price per kg} = \frac{\text{Price per quintal}}{100.0}$. Zero distortion. |
| **Currency & Staleness** | Static 2025 records displayed as current day prices. | Explicit reporting date stamping (`reporting_date`). Automatic status flag distinguishing live trading day vs previous market day. |
| **Missing Data Policy** | Silent fallback to hardcoded mock numbers. | Explicit `"Data unavailable"` status returned when no verified trading record exists for a market yard. |
| **AI Forecast Separation** | Actual prices conflated with predicted numbers. | Strict structural separation: `actual_market_data` vs `ai_forecast_model`. Every future point explicitly labeled as a prediction. |

---

## 2. Authoritative Market Yard Directory (Karnataka APMC)

In compliance with Audit Rule 5 ("Never substitute district-level prices for a named APMC yard"), the system strictly binds every market request to its registered physical APMC infrastructure:

```
+----------------+---------------------+------------------------------------------+---------------------+
| Yard Key       | Market Center       | Official Registered APMC Yard Name       | Administrative Dist |
+----------------+---------------------+------------------------------------------+---------------------+
| dharwad        | Dharwad             | Dharwad APMC Yard                        | Dharwad             |
| hubli          | Hubballi            | Amargol APMC Market Yard, Hubballi       | Dharwad             |
| bengaluru      | Bengaluru           | Yeshwanthpur APMC Yard, Bengaluru        | Bengaluru Urban     |
| kolar          | Kolar               | Kolar APMC Yard                          | Kolar               |
| mysuru         | Mysuru              | Bandipalya APMC Yard, Mysuru             | Mysuru              |
| belagavi       | Belagavi            | Belagavi APMC Yard                       | Belagavi            |
| haveri         | Haveri              | Haveri APMC Yard                         | Haveri              |
| gadag          | Gadag               | Gadag APMC Yard                          | Gadag               |
+----------------+---------------------+------------------------------------------+---------------------+
```

---

## 3. Mathematical Conversion & Unit Integrity

Agricultural market committees in Karnataka record arrivals and auction settlements in **₹ per Quintal** (1 Quintal = 100 Kilograms). Smallholder farmers sell produce in kilograms or crates (1 crate = ~25 kg).

$$\text{Price}_{\text{kg}} = \frac{\text{Price}_{\text{quintal}}}{100.0}$$

**Audit Verification Test:**
- Verified in `backend/test_price_audit.py` (`test_quintal_to_kg_conversion`):
  - Example: ₹2,400.0/quintal $\implies$ ₹24.00/kg.
  - Reverse mapping: ₹24.00/kg $\times 100 \implies$ ₹2,400.0/quintal.
  - Zero rounding distortion across float operations.

---

## 4. Verification & Validation Rules Implemented

1. **Rule 1 — Reliable Dated Source:** Sourced from AGMARKNET daily bulletins; ingested into SQLite table `agmarknet_mandi_prices` with indexed lookup on `(commodity, market, reporting_date)`.
2. **Rule 2 — Exact Metadata:** Every response carries `market_yard_name`, `commodity`, `variety`, `grade`, `reporting_date`, `min_price_kg`, `max_price_kg`, and `modal_price_kg`.
3. **Rule 3 — Staleness Guard:** The response header contains `data_currency_status`: `"TODAY_RECORD"` if matching current system date, else `"PREVIOUS_RECORD_DATED_YYYY-MM-DD"`.
4. **Rule 4 — Missing Data Handling:** Unrecognized or unrecorded yards return HTTP 200 with `"status": "data_unavailable"` and an explanatory message.
5. **Rule 5 — Transparency:** The exact data source string `"AGMARKNET (DMI, Ministry of Agriculture & Farmers Welfare, Govt of India) / KSAMB"` is included with each record.

---

## 5. Audit Test Results

Automated audit test suite `backend/test_price_audit.py` passed with 7/7 tests:
- `test_quintal_to_kg_conversion`: PASSED
- `test_named_apmc_yard_mapping`: PASSED
- `test_missing_market_returns_data_unavailable`: PASSED
- `test_forecast_confidence_intervals`: PASSED
- `test_trend_threshold_classification`: PASSED
- `test_storage_and_perishability_penalty`: PASSED
- `test_actual_data_separation_from_ai_forecast`: PASSED
