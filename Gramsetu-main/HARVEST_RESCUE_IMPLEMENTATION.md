# HARVEST RESCUE AI — SYSTEM IMPLEMENTATION DOCUMENTATION
**System**: GramSetu AI Ecosystem  
**Module**: Harvest Rescue AI (Smart Harvest, Storage, Buyer Matching & Village Logistics)  
**Backend**: FastAPI, Python 3.15, SQLite 3 (WAL mode, busy_timeout=30s)  
**Mobile**: React Native, Expo Router, TypeScript  
**Date**: November 2026  
**Status**: PRODUCTION READY

---

## 1. Database Architecture & Schema

The Harvest Rescue AI database layer is implemented directly in `backend/database.py` and persisted in SQLite (`backend/gramsetu.db`).

### 1.1 Tables Created

```sql
-- 1. Harvest Lots: Core registry of farmer harvested produce
CREATE TABLE IF NOT EXISTS harvest_lots (
    id TEXT PRIMARY KEY,                       -- Format: LOT-KA-XXXXXXXX
    farmer_id TEXT NOT NULL,
    farmer_name TEXT NOT NULL,
    farmer_phone TEXT NOT NULL,
    crop TEXT NOT NULL,                        -- Tomato, Potato, Onion, Brinjal, etc.
    variety TEXT,                              -- e.g. Arka Rakshak Hybrid
    quantity REAL NOT NULL,
    unit TEXT NOT NULL DEFAULT 'kg',           -- kg, quintal, crate, bag, ton
    weight_kg REAL NOT NULL,
    harvest_date TEXT NOT NULL,                -- YYYY-MM-DD
    village TEXT NOT NULL,
    location TEXT NOT NULL,
    visible_condition TEXT NOT NULL,           -- Fresh Harvest, Good Quality, Minor Blemishes, Ripe, Overripe/Urgent
    expected_price_per_unit REAL NOT NULL,
    available_selling_date TEXT NOT NULL,
    storage_required INTEGER DEFAULT 0,
    status TEXT DEFAULT 'AVAILABLE',           -- AVAILABLE, POOLED, STORED, SOLD, IN_TRANSIT
    pool_id TEXT,
    storage_booking_id TEXT,
    transport_booking_id TEXT,
    buyer_offer_id TEXT,
    qr_code_payload TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Harvest Pools: Village-level shared transport vehicles
CREATE TABLE IF NOT EXISTS harvest_pools (
    id TEXT PRIMARY KEY,                       -- Format: POOL-XXXXXX
    creator_phone TEXT NOT NULL,
    creator_name TEXT NOT NULL,
    village TEXT NOT NULL,
    destination_mandi TEXT NOT NULL,           -- e.g. Hubli APMC Mega Yard
    vehicle_type TEXT NOT NULL,                -- Tata Ace (1.5T), Mahindra Bolero Maxi (2.0T), etc.
    max_capacity_kg REAL NOT NULL,
    current_weight_kg REAL DEFAULT 0.0,
    base_fare REAL NOT NULL,
    per_km_rate REAL NOT NULL,
    estimated_distance_km REAL NOT NULL,
    total_fare REAL NOT NULL,
    scheduled_date TEXT NOT NULL,
    delivery_window TEXT NOT NULL,
    status TEXT DEFAULT 'OPEN',                -- OPEN, FULL, CONFIRMED, IN_TRANSIT, DELIVERED, CANCELLED
    transport_booking_id TEXT,
    pickup_otp TEXT,                           -- 6-digit cryptographic verification code
    delivery_otp TEXT,                         -- 6-digit cryptographic delivery handover code
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Harvest Pool Members: Individual farmer participations in pooled vehicles
CREATE TABLE IF NOT EXISTS harvest_pool_members (
    id TEXT PRIMARY KEY,                       -- Format: PMEM-XXXXXX
    pool_id TEXT NOT NULL,
    lot_id TEXT NOT NULL,
    farmer_phone TEXT NOT NULL,
    farmer_name TEXT NOT NULL,
    crop TEXT NOT NULL,
    weight_kg REAL NOT NULL,
    fare_share REAL NOT NULL,                  -- Proportional fare split
    status TEXT DEFAULT 'JOINED',              -- JOINED, CONFIRMED, CANCELLED
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(pool_id) REFERENCES harvest_pools(id),
    FOREIGN KEY(lot_id) REFERENCES harvest_lots(id)
);

-- 4. Harvest Buyer Offers: Wholesale direct trade bids
CREATE TABLE IF NOT EXISTS harvest_buyer_offers (
    id TEXT PRIMARY KEY,                       -- Format: OFFER-XXXXXX
    lot_id TEXT NOT NULL,
    buyer_id TEXT NOT NULL,
    buyer_name TEXT NOT NULL,
    buyer_phone TEXT NOT NULL,
    buyer_org TEXT,
    crop TEXT NOT NULL,
    quantity REAL NOT NULL,
    offered_price_per_unit REAL NOT NULL,
    total_offer_amount REAL NOT NULL,
    delivery_location TEXT NOT NULL,
    payment_terms TEXT NOT NULL,
    valid_until TEXT NOT NULL,
    status TEXT DEFAULT 'PENDING',              -- PENDING, ACCEPTED, REJECTED, EXPIRED
    counter_price REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(lot_id) REFERENCES harvest_lots(id)
);

-- 5. Lot Custody Logs: Immutable audit log for lot provenance & QR passport
CREATE TABLE IF NOT EXISTS lot_custody_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lot_id TEXT NOT NULL,
    action TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    details TEXT,
    location TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 2. Backend API Specification (`backend/routers/harvest_rescue.py`)

Harvest Rescue AI exposes 15 dedicated endpoints registered under the `/harvest-rescue` prefix.

| Endpoint | Method | Purpose | Input / Query Params |
|---|---|---|---|
| `/harvest-rescue/register` | `POST` | Register a harvested crop lot with condition, price & village | `HarvestLotCreate` JSON payload |
| `/harvest-rescue/lots` | `GET` | List lots filtered by farmer phone, crop, village, or status | `farmer_phone`, `crop`, `village`, `status` |
| `/harvest-rescue/lots/{lot_id}` | `GET` | Retrieve complete details of a specific harvest lot | `lot_id` |
| `/harvest-rescue/lots/{lot_id}/passport` | `GET` | Generate cryptographic QR passport payload, digital seal, and custody history | `lot_id` |
| `/harvest-rescue/lots/{lot_id}/decision` | `GET` | Run Smart Selling Decision Engine comparing 4 monetization paths | `lot_id` |
| `/harvest-rescue/pools` | `GET` | Retrieve active village transport pools with live remaining capacity | `village`, `destination_mandi`, `status` |
| `/harvest-rescue/pools/create` | `POST` | Initiate a new village transport pooling group | `HarvestPoolCreate` JSON payload |
| `/harvest-rescue/pools/{pool_id}/join` | `POST` | Join an existing pool; validates capacity and calculates fair fare share | `lot_id`, `farmer_phone`, `farmer_name` |
| `/harvest-rescue/pools/{pool_id}/book-transport` | `POST` | Finalize pool, generate master + sub bookings in `transport_bookings`, generate anti-theft OTPs | `pool_id` |
| `/harvest-rescue/lots/{lot_id}/buyer-matches` | `GET` | Match lot with verified Green Mandi wholesale buyers & co-ops | `lot_id` |
| `/harvest-rescue/offers/create` | `POST` | Create a direct buyer purchase offer for a registered lot | `BuyerOfferCreate` JSON payload |
| `/harvest-rescue/offers/{offer_id}/accept` | `POST` | Farmer accepts buyer offer, locks deal, marks lot `SOLD`, logs custody event | `offer_id` |
| `/harvest-rescue/offers/{offer_id}/negotiate` | `POST` | Farmer submits counter-offer price per unit | `counter_price_per_unit` |
| `/harvest-rescue/storage-options` | `GET` | Fetch certified cold storages with real-time available capacity | `crop`, `village` |
| `/harvest-rescue/lots/{lot_id}/reserve-storage` | `POST` | Reserve cold storage, decrement facility capacity, create booking in `storage_bookings` | `StorageReserveRequest` JSON payload |
| `/harvest-rescue/calculate-earnings` | `POST` | Calculate itemized net returns comparing individual transit vs pooled transit | `crop`, `weight_kg`, `selling_price_per_kg`, etc. |

---

## 3. Mathematical Decision Engine

The Smart Selling Decision Engine deterministically calculates net farmer returns across four realistic avenues without fabricating phantom prices:

### Pathway 1: Sell Immediately (Local APMC Mandi)
$$\text{Gross Revenue} = \text{Weight (kg)} \times P_{\text{local\_apmc}}$$
$$\text{Net Return} = \text{Gross Revenue} - \left( \text{Local Mandi Transport} + \text{Handling Fee} + 1.5\% \text{ APMC User Cess} \right)$$

### Pathway 2: Cold Storage & Sell Later
$$\text{Gross Revenue} = \text{Weight (kg)} \times P_{\text{forecast\_30d}}$$
$$\text{Storage Cost} = \text{Weight (MT)} \times \text{Daily Rate} \times \text{Days} + \text{Inward/Outward Handling}$$
$$\text{Net Return} = \text{Gross Revenue} - \left( \text{Storage Cost} + \text{Round-trip Transit} + 1.5\% \text{ Cess} \right)$$
*(Note: If condition is "Overripe" or "Urgent Sale", this pathway is flagged with high degradation penalty).*

### Pathway 3: Village Pooled Transport (High-Price Hubli/Bengaluru Mandi)
$$\text{Gross Revenue} = \text{Weight (kg)} \times P_{\text{metro\_mandi}}$$
$$\text{Individual Fair Share Fare} = \text{Total Pool Fare} \times \left( \frac{\text{Lot Weight (kg)}}{\text{Total Vehicle Pooled Weight (kg)}} \right)$$
$$\text{Net Return} = \text{Gross Revenue} - \left( \text{Individual Fair Share Fare} + \text{Terminal Unloading} + 1.5\% \text{ Cess} \right)$$

### Pathway 4: Direct Wholesale Buyer (Green Mandi)
$$\text{Gross Revenue} = \text{Weight (kg)} \times P_{\text{contract\_offer}}$$
$$\text{Net Return} = \text{Gross Revenue} - \left( \text{Buyer Gateway Escrow Fee (1.0\%)} \right)$$
*(Zero APMC cess and zero middleman commission).*

The recommendation algorithm automatically scores each pathway by net return and feasibility (accounting for produce perishability), highlighting the optimal strategy with full tariff disclosures.

---

## 4. Village-Level Transport Pooling Algorithm

### 4.1 Strict Capacity Enforcement & Overbooking Protection
Before admitting a farmer's lot into a vehicle pool:
```python
remaining_capacity = pool['max_capacity_kg'] - pool['current_weight_kg']
if lot['weight_kg'] > remaining_capacity:
    raise HTTPException(
        status_code=400,
        detail=f"Vehicle capacity exceeded! This {pool['vehicle_type']} has only {remaining_capacity:.0f} kg remaining space. Your lot is {lot['weight_kg']:.0f} kg."
    )
```

### 4.2 Proportional Fare Splitting
$$\text{Farmer Share} = \text{Total Vehicle Fare} \times \left( \frac{\text{Farmer Lot Weight}}{\text{Total Pooled Weight}} \right)$$
Every participant's fare share is dynamically updated as new members join, ensuring fair division of logistics overhead.

### 4.3 Anti-Theft Verification Handshake
Upon final vehicle dispatch:
- A 6-digit **Pickup Verification OTP** is issued to the loading coordinator.
- A 6-digit **Delivery Handover OTP** is issued to the driver and verified at the destination APMC weighbridge.
- Master and individual sub-bookings are automatically linked to `transport_bookings`, ensuring seamless visibility in each farmer's **My Transit Trips** dashboard.

---

## 5. Cryptographic QR Crop Lot Passport

Every registered harvest lot receives an immutable digital identity:
- **Canonical Digital Seal**:
  $$\text{SHA-256}\left( \text{LotID} \,\|\, \text{FarmerPhone} \,\|\, \text{Crop} \,\|\, \text{Weight} \,\|\, \text{HarvestDate} \,\|\, \text{Condition} \,\|\, \text{Origin} \right)$$
- **Privacy Masking**: Farmer phone number is masked for public display (e.g., `+91 98801****3`), preventing unauthorized telemarketing while preserving verifiable provenance.
- **Immutable Checkpoints**: Custody logging automatically records timestamps, actor names, and geographic locations for:
  - `HARVEST_REGISTERED`
  - `POOL_ATTACHED`
  - `STORAGE_RESERVED`
  - `DIRECT_OFFER_ACCEPTED`
  - `IN_TRANSIT`
  - `DELIVERED_AT_MANDI`

---

## 6. Mobile Application Integration (`mobile/app/harvest-rescue.tsx`)

The React Native screen provides a 5-tab interface:
1. **Register Produce**: Fast entry with crop chips (Tomato, Potato, Onion, Brinjal, Chilli, etc.), variety, condition selector cards, village location, and expected price.
2. **My Lots**: View registered produce batches, lot status badges, launch QR Passport, check smart selling advice, and inspect buyer bids.
3. **Smart Selling Advice**: Visual comparison cards of all 4 selling avenues with highlighted "Highest Net" badge, gross revenues, and disclosed cost breakdowns.
4. **Village Pooling**: Real-time vehicle load progress bars, farmer member rosters, "Join Pool" modal with capacity validator, "Create Pool" modal, and Anti-theft OTP display.
5. **Buyers & Cold Hub**: Direct purchase bids from wholesale retailers with 1-tap accept deal, and real-time cold storage facility cards with 1-tap booking.
6. **QR Passport Modal**: High-contrast SVG QR code, cryptographic hash seal, and chronological custody timeline.
