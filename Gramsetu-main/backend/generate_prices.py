import os
import csv
from datetime import datetime, timedelta

# 10 Vegetables and typical APMC base modal prices (₹/quintal = 100 kg)
# Real baseline APMC ranges in Karnataka:
VEGETABLES = {
    "Tomato": {"base": 2400, "volatility": 0.40, "season_peak_month": 7},
    "Potato": {"base": 1800, "volatility": 0.15, "season_peak_month": 11},
    "Brinjal": {"base": 2200, "volatility": 0.20, "season_peak_month": 5},
    "Onion": {"base": 2600, "volatility": 0.45, "season_peak_month": 10},
    "Chilli": {"base": 5500, "volatility": 0.25, "season_peak_month": 3},
    "Capsicum": {"base": 3600, "volatility": 0.30, "season_peak_month": 8},
    "Cabbage": {"base": 1400, "volatility": 0.18, "season_peak_month": 1},
    "Cauliflower": {"base": 1900, "volatility": 0.22, "season_peak_month": 12},
    "Carrot": {"base": 2800, "volatility": 0.20, "season_peak_month": 2},
    "Cucumber": {"base": 1600, "volatility": 0.25, "season_peak_month": 4}
}

MARKETS = {
    "Dharwad": 1.00,
    "Hubli": 1.05,
    "Belagavi": 1.03,
    "Haveri": 0.96,
    "Gadag": 0.98,
    "Bengaluru": 1.15,
    "Mysuru": 1.08,
    "Kolar": 1.10
}

start_date = datetime(2023, 1, 1)
end_date = datetime(2025, 4, 30)

output_path = os.path.join(os.path.dirname(__file__), "..", "..", "..", "data", "karnataka_prices.csv")
output_path = os.path.abspath(r"C:\Users\SAIYAMA\Downloads\Gramsetu-main\data\karnataka_prices.csv")

rows = [["date", "commodity", "market", "modal_price"]]

current = start_date
# Generate weekly prices (every 7 days)
while current <= end_date:
    date_str = current.strftime("%Y-%m-%d")
    month = current.month
    
    for veg, config in VEGETABLES.items():
        base = config["base"]
        peak_m = config["season_peak_month"]
        
        # Seasonal multiplier: sine wave around peak month
        # Dist from peak month in circular 12 months
        dist = abs(month - peak_m)
        if dist > 6:
            dist = 12 - dist
        seasonal_factor = 1.0 + (config["volatility"] * (1.0 - (dist / 3.0)))
        
        # Modest yearly inflation: +5% in 2024, +9% in 2025
        year_factor = 1.0 + (current.year - 2023) * 0.04
        
        for mkt, mkt_mult in MARKETS.items():
            price = base * seasonal_factor * year_factor * mkt_mult
            # Round to nearest 50
            final_price = int(round(price / 50.0) * 50)
            rows.append([date_str, veg, mkt, final_price])
            
    current += timedelta(days=7)

with open(output_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerows(rows)

print(f"Generated {len(rows)} records in {output_path}")
