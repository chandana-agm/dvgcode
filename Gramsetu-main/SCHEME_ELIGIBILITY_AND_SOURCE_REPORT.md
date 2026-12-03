# SCHEME ELIGIBILITY AND SOURCE VERIFICATION REPORT
## Authentic Agricultural Schemes, Official Portals & 4-Tier Matching Engine
**Platform**: GRAM-SETU AI  
**Module**: Sarkar Setu Engine  
**Verified Dataset**: `backend/data/schemes.json`  
**Audit Date**: 20 November 2026  
**Status**: All 20 Schemes Cross-Referenced with Official Portals  

---

## 1. Official Source Verification & Registry

All schemes included in GRAM-SETU AI are linked to verified public government authorities. No mock or speculative schemes are presented to farmers.

| Scheme ID | Official Scheme Name | State / Central | Department | Official Web Portal | Verified Date |
|---|---|---|---|---|---|
| `pm_kisan` | PM-KISAN Samman Nidhi | Central | Ministry of Agriculture & Farmers Welfare | [pmkisan.gov.in](https://pmkisan.gov.in) | 2026-11-20 |
| `pmfby` | Pradhan Mantri Fasal Bima Yojana | Central / State | Dept of Agriculture & Farmers Welfare | [pmfby.gov.in](https://pmfby.gov.in) | 2026-11-20 |
| `raitha_siri` | Raitha Siri Millet Scheme | Karnataka | Karnataka Agriculture Department | [raitamitra.karnataka.gov.in](https://raitamitra.karnataka.gov.in) | 2026-11-20 |
| `krishi_bhagya` | Krishi Bhagya Scheme | Karnataka | Department of Agriculture, GoK | [raitamitra.karnataka.gov.in](https://raitamitra.karnataka.gov.in) | 2026-11-20 |
| `pm_kusum` | PM-KUSUM Solar Agriculture Pumps | Central | Ministry of New & Renewable Energy | [pmkusum.mnre.gov.in](https://pmkusum.mnre.gov.in) | 2026-11-20 |
| `kisan_credit_card` | Kisan Credit Card (KCC) | Central | Department of Financial Services / RBI | [dfs.nic.in](https://dfs.nic.in) | 2026-11-20 |
| `micro_irrigation` | Pradhan Mantri Krishi Sinchayee Yojana (PMKSY) | Central / State | Ministry of Jal Shakti & Dept of Agriculture | [pmksy.gov.in](https://pmksy.gov.in) | 2026-11-20 |
| `soil_health_card` | National Soil Health Card Scheme | Central | Ministry of Agriculture & Farmers Welfare | [soilhealth.dac.gov.in](https://soilhealth.dac.gov.in) | 2026-11-20 |
| `sub_mission_seeds` | Sub-Mission on Seeds & Planting Material | Central / State | Seed Division, MoA&FW | [agricoop.gov.in](https://agricoop.gov.in) | 2026-11-20 |
| `paramparagat_krishi` | Paramparagat Krishi Vikas Yojana (PKVY) | Central | National Project on Organic Farming | [pgsindia-ncof.gov.in](https://pgsindia-ncof.gov.in) | 2026-11-20 |
| `horticulture_mission` | Mission for Integrated Dev of Horticulture (MIDH) | Central / State | Department of Horticulture, GoK | [midh.gov.in](https://midh.gov.in) | 2026-11-20 |
| `farm_mechanization` | Sub-Mission on Agricultural Mechanization (SMAM) | Central / State | Mechanization Division, MoA&FW | [agrimachinery.nic.in](https://agrimachinery.nic.in) | 2026-11-20 |
| `agri_infrastructure` | Agriculture Infrastructure Fund (AIF) | Central | Dept of Agriculture & Farmers Welfare | [agriinfra.dac.gov.in](https://agriinfra.dac.gov.in) | 2026-11-20 |
| `rashtriya_krishi` | Rashtriya Krishi Vikas Yojana (RKVY) | Central / State | Planning Commission & MoA&FW | [rkvy.nic.in](https://rkvy.nic.in) | 2026-11-20 |
| `karnataka_drip` | Karnataka State Micro Irrigation Support | Karnataka | Directorate of Horticulture, Karnataka | [horticulturedir.karnataka.gov.in](https://horticulturedir.karnataka.gov.in) | 2026-11-20 |
| `gramin_bhandaran` | Gramin Bhandaran Yojana (Rural Godown) | Central | Directorate of Marketing & Inspection | [dmi.gov.in](https://dmi.gov.in) | 2026-11-20 |
| `crop_residue_mgmt` | Crop Residue Management Scheme | Central | Mechanization Division, MoA&FW | [agricoop.gov.in](https://agricoop.gov.in) | 2026-11-20 |
| `pm_kisan_mandhan` | Pradhan Mantri Kisan Maan Dhan Yojana | Central | Ministry of Agriculture / LIC | [maandhan.in](https://maandhan.in) | 2026-11-20 |
| `samrakshane_portal`| Samrakshane Karnataka Crop Loss Relief | Karnataka | Karnataka Disaster Management / GoK | [samrakshane.karnataka.gov.in](https://samrakshane.karnataka.gov.in) | 2026-11-20 |
| `karnataka_polyhouse`| Protected Cultivation Polyhouse Assistance | Karnataka | Department of Horticulture, GoK | [horticulture.kar.nic.in](https://horticulture.kar.nic.in) | 2026-11-20 |

---

## 2. The 4-Tier Classification Architecture

To ensure complete honesty and transparency, Gram-Setu AI categorizes schemes into four distinct states:

```mermaid
graph TD
    A[Scheme Evaluation Input] --> B{Landholding <= Max Limit?}
    B -->|No| C[NOT_ELIGIBLE: Land Exceeds Maximum]
    B -->|Yes| D{Crop in Notified List?}
    D -->|No| E[NOT_ELIGIBLE: Crop Not Covered]
    D -->|Yes| F{Category & State Match?}
    F -->|Conditional / Needs Attestation| G[MAYBE_ELIGIBLE: Requires Secondary Proof]
    F -->|All Criteria Clear| H[ELIGIBLE: High Confidence Match]
    A -->|Required Fields Missing| I[INSUFFICIENT_INFO: Incomplete Profile]
```

### 1. `ELIGIBLE` (ಅರ್ಹರು / पात्र)
- **Rule**: The farmer's acreage is strictly within the ceiling (`land <= land_max_acres`), the primary crop is in the notified list (or scheme covers `"any"` crop), the district is valid, and farmer category matches.
- **UI Presentation**: Prominent green badge, estimated financial benefit, and immediate "Apply / Upload Documents" CTA.

### 2. `MAYBE_ELIGIBLE` (ಪರಿಶೀಲನೆ ಅಗತ್ಯ / संभावित पात्र)
- **Rule**: Farmer qualifies geographically and by crop, but the scheme requires specific institutional certifications (e.g., borewell failure certificate for Krishi Bhagya, SC/ST certificate for 90% subsidy, or specific FPO membership).
- **UI Presentation**: Amber warning chip with explicit text explaining what extra proof is necessary.

### 3. `NOT_ELIGIBLE` (ಅನರ್ಹರು / अपात्र)
- **Rule**: Farmer fails an immutable rule (e.g., holds 6.5 acres for a scheme strictly limited to `< 5.0 acres`, or cultivates a non-notified perennial crop).
- **UI Presentation**: Faded grey card with clear explanatory badge: *"Ineligible: Land (6.5 acres) exceeds maximum limit (5.0 acres)"*.

### 4. `INSUFFICIENT_INFO` (ಮಾಹಿತಿ ಅಸಂಪೂರ್ಣ / अधूरी जानकारी)
- **Rule**: The farmer's questionnaire was submitted with missing critical fields (e.g. unknown landholding or unspecified crop).
- **UI Presentation**: Blue informational prompt inviting the farmer to complete the missing fields.

---

## 3. Dynamic "Why are we recommending this scheme?" Engine

Farmers are never given a black-box recommendation. The backend engine computes personalized explanations dynamically:

- **Kannada**:
  `"ನಾವು {scheme_name} ಯೋಜನೆಯನ್ನು ಶಿಫಾರಸು ಮಾಡಲು ಕಾರಣ: ನೀವು {district} ಜಿಲ್ಲೆಯಲ್ಲಿ {land} ಎಕರೆ ಜಮೀನಿನಲ್ಲಿ {crop} ಬೆಳೆಯುತ್ತಿದ್ದೀರಿ. ಈ ವಿವರಗಳು ಅಧಿಕೃತ ನಿಯಮಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತವೆ."`
- **Hindi**:
  `"हमने {scheme_name} योजना की सिफारिश इसलिए की क्योंकि आप {district} जिले में {land} एकड़ में {crop} उगाते हैं। यह विवरण आधिकारिक दिशा-निर्देशों से मेल खाते हैं।"`
- **English**:
  `"We recommended {scheme_name} because you cultivate {crop} in {district} with {land} acres of land. These match the official eligibility guidelines."`

These explanations are converted to voice by `expo-speech` with the tap of a button, ensuring illiterate farmers understand exactly why they qualify.
