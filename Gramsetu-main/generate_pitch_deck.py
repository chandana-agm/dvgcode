import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_deck():
    prs = Presentation()
    # 16:9 Widescreen standard
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    blank_layout = prs.slide_layouts[6]

    # Theme Colors
    COLOR_PRIMARY = RGBColor(21, 128, 61)     # #15803D Forest Green
    COLOR_SECONDARY = RGBColor(5, 150, 105)   # #059669 Emerald Green
    COLOR_DARK = RGBColor(15, 23, 42)         # #0F172A Dark Slate
    COLOR_CARD = RGBColor(241, 245, 249)      # #F1F5F9 Light Gray
    COLOR_WHITE = RGBColor(255, 255, 255)
    COLOR_GOLD = RGBColor(217, 119, 6)        # #D97706 Warm Amber
    COLOR_MUTED = RGBColor(100, 116, 139)     # #64748B Slate Text

    def add_header(slide, title_text, category_text="GRAM-SETU AI · HACKWARTS 2026"):
        # Top banner category
        cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(0.35))
        tf_cat = cat_box.text_frame
        tf_cat.word_wrap = True
        p_cat = tf_cat.paragraphs[0]
        p_cat.text = category_text.upper()
        p_cat.font.size = Pt(11)
        p_cat.font.bold = True
        p_cat.font.color.rgb = COLOR_SECONDARY

        # Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.75), Inches(11.7), Inches(0.8))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.size = Pt(26)
        p_title.font.bold = True
        p_title.font.color.rgb = COLOR_DARK

        # Accent line
        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.55), Inches(11.733), Inches(0.04))
        line.fill.solid()
        line.fill.fore_color.rgb = COLOR_SECONDARY
        line.line.color.rgb = COLOR_SECONDARY

    # -------------------------------------------------------------
    # SLIDE 1: Title Slide (Dark Forest Green Background)
    # -------------------------------------------------------------
    s1 = prs.slides.add_slide(blank_layout)
    bg1 = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
    bg1.fill.solid()
    bg1.fill.fore_color.rgb = COLOR_DARK
    bg1.line.color.rgb = COLOR_DARK

    # Accent badge
    badge = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(1.2), Inches(5.2), Inches(0.45))
    badge.fill.solid()
    badge.fill.fore_color.rgb = COLOR_PRIMARY
    badge.line.color.rgb = COLOR_PRIMARY
    tf_b = badge.text_frame
    p_b = tf_b.paragraphs[0]
    p_b.text = "🏆 HACKWARTS 2026 · FINAL EVALUATION (ROUND 3)"
    p_b.font.size = Pt(11)
    p_b.font.bold = True
    p_b.font.color.rgb = COLOR_WHITE
    p_b.alignment = PP_ALIGN.CENTER

    # Main Title
    t1_box = s1.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(11.3), Inches(1.5))
    tf1 = t1_box.text_frame
    p1 = tf1.paragraphs[0]
    p1.text = "🌾 GRAM-SETU AI"
    p1.font.size = Pt(48)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_WHITE

    p1_sub = tf1.add_paragraph()
    p1_sub.text = "ಗ್ರಾಮಸೇತು AI — Karnataka Farmers' Digital Intelligence, Market Analytics & Anti-Fraud Platform"
    p1_sub.font.size = Pt(20)
    p1_sub.font.color.rgb = RGBColor(167, 243, 208)

    # Core value proposition card
    vp_card = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(3.6), Inches(11.333), Inches(2.2))
    vp_card.fill.solid()
    vp_card.fill.fore_color.rgb = RGBColor(30, 41, 59)
    vp_card.line.color.rgb = COLOR_PRIMARY
    tf_vp = vp_card.text_frame
    tf_vp.word_wrap = True

    vp_p = tf_vp.paragraphs[0]
    vp_p.text = "Empowering Karnataka smallholder farmers through ₹0 Stack, Offline-First technology:"
    vp_p.font.size = Pt(15)
    vp_p.font.bold = True
    vp_p.font.color.rgb = COLOR_GOLD

    bullets = [
        "🌾 Harvest Rescue AI: Smart post-harvest selling decision engine & village transport pooling",
        "📈 Bhavishya-Setu: 15-day Holt-Winters price forecasting & 8 APMC mandi arbitrage analysis",
        "🎙️ Swar-Setu: Multilingual Kannada/Hindi/English voice AI assistant",
        "📋 Satya-Ledger: Anti-fraud voice agreements with hardware biometrics & Sec 65B legal certificates",
        "🏪 Green Mandi & Connect Hub: 0% middleman direct trade, certified cold storage & anti-theft OTP logistics"
    ]
    for b in bullets:
        p = tf_vp.add_paragraph()
        p.text = "• " + b
        p.font.size = Pt(13)
        p.font.color.rgb = COLOR_WHITE

    # Footer team
    f_box = s1.shapes.add_textbox(Inches(1.0), Inches(6.1), Inches(11.3), Inches(0.8))
    tf_f = f_box.text_frame
    pf = tf_f.paragraphs[0]
    pf.text = "Gram-Setu AI  |  Built for Karnataka Farmers  |  ₹0 Stack  |  100% Working Prototype"
    pf.font.size = Pt(13)
    pf.font.bold = True
    pf.font.color.rgb = RGBColor(148, 163, 184)

    # -------------------------------------------------------------
    # SLIDE 2: Problem Statement
    # -------------------------------------------------------------
    s2 = prs.slides.add_slide(blank_layout)
    add_header(s2, "The Crisis in Indian Agriculture: 4 Critical Post-Harvest Failures", "PROBLEM STATEMENT & GROUND REALITY")

    problems = [
        ("1. Distress Selling at ₹0–₹2/kg", 
         "Tomato and onion prices crash by up to 300% during peak harvest gluts.\nFarmers dump produce on the highway because holding or transporting without intelligence causes heavier losses.",
         "📉 Extreme Price Volatility"),
        ("2. The 'Single-Tempo' Transport Trap",
         "Smallholders (300–500 kg lots) must hire an entire Tata Ace or auto for ₹1,500–₹2,500.\nFreight alone devours 30% to 50% of total crop value! No pooled transport exists.",
         "🚛 40% Freight Burden"),
        ("3. Verbal Contract Fraud & Middlemen",
         "95% of mandi trade is verbal or on scrap paper. Middlemen take 8%–15% cuts, renege on agreed rates upon unloading, or delay payment for months with zero legal recourse.",
         "⚖️ Zero Legal Protection"),
        ("4. Broken Cold Chain & Information Gap",
         "Smallholders cannot access cold storage (traditionally rented only to large bulk traders).\nFarmers have no visibility into vacant cold rooms or price arbitrage in metro mandis.",
         "❄️ 30%+ Spoilage Loss")
    ]

    for i, (p_title, p_desc, p_badge) in enumerate(problems):
        col = i % 2
        row = i // 2
        x = Inches(0.8 + col * 5.95)
        y = Inches(1.8 + row * 2.6)

        card = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(5.75), Inches(2.35))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_CARD
        card.line.color.rgb = RGBColor(226, 232, 240)

        tf = card.text_frame
        tf.word_wrap = True

        p1 = tf.paragraphs[0]
        p1.text = p_badge
        p1.font.size = Pt(11)
        p1.font.bold = True
        p1.font.color.rgb = COLOR_GOLD

        p2 = tf.add_paragraph()
        p2.text = p_title
        p2.font.size = Pt(15)
        p2.font.bold = True
        p2.font.color.rgb = COLOR_DARK

        p3 = tf.add_paragraph()
        p3.text = p_desc
        p3.font.size = Pt(12)
        p3.font.color.rgb = RGBColor(51, 65, 85)

    # -------------------------------------------------------------
    # SLIDE 3: Proposed Solution — The Gram-Setu AI Ecosystem
    # -------------------------------------------------------------
    s3 = prs.slides.add_slide(blank_layout)
    add_header(s3, "Gram-Setu AI: Unified Intelligence & Trust Architecture", "PROPOSED SOLUTION")

    modules = [
        ("🌾 Harvest Rescue AI", "Post-Harvest Command", "4-pathway selling decision engine, village-level transport pooling, and cryptographic QR crop lot passports with masked farmer privacy."),
        ("📈 Bhavishya-Setu", "Price Intelligence", "15-day Holt-Winters price forecasting, 95% confidence intervals, and automated Hold vs. Sell recommendations factoring daily cold chain fees."),
        ("🎙️ Swar-Setu", "Multilingual Voice AI", "Voice-first assistant in Kannada, Hindi, and English. Farmers can speak queries naturally to check weather, mandis, and government schemes."),
        ("📋 Satya-Ledger", "Anti-Fraud Contracts", "Multilingual voice agreements with hardware fingerprint biometrics (WebAuthn), SHA-256 tamper seals, and Sec 65B Indian IT Act legal PDF certificates."),
        ("🏪 Green Mandi", "0% Middleman B2B Trade", "Direct farmer-to-retailer marketplace, instant demand match-selling, and protected UPI escrow payouts released via 6-digit delivery OTPs."),
        ("❄️ Storage & Transport", "Shared Infrastructure", "Real-time certified cold storage booking with zero-overbooking engine + rural transit fleet with live GPS telemetry and weighbridge POD.")
    ]

    for i, (m_title, m_sub, m_desc) in enumerate(modules):
        col = i % 3
        row = i // 3
        x = Inches(0.8 + col * 3.95)
        y = Inches(1.8 + row * 2.6)

        card = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(3.78), Inches(2.35))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_WHITE
        card.line.color.rgb = COLOR_PRIMARY
        card.line.width = Pt(1.5)

        tf = card.text_frame
        tf.word_wrap = True

        p1 = tf.paragraphs[0]
        p1.text = m_title
        p1.font.size = Pt(14)
        p1.font.bold = True
        p1.font.color.rgb = COLOR_PRIMARY

        p2 = tf.add_paragraph()
        p2.text = m_sub.upper()
        p2.font.size = Pt(10)
        p2.font.bold = True
        p2.font.color.rgb = COLOR_GOLD

        p3 = tf.add_paragraph()
        p3.text = m_desc
        p3.font.size = Pt(11)
        p3.font.color.rgb = RGBColor(51, 65, 85)

    # -------------------------------------------------------------
    # SLIDE 4: Innovation 1 — Harvest Rescue AI & Village Pooling
    # -------------------------------------------------------------
    s4 = prs.slides.add_slide(blank_layout)
    add_header(s4, "Harvest Rescue AI: Deterministic Decision Engine & Village Pooling", "FLAGSHIP INNOVATION 1")

    # Left Card: Decision Engine
    c_left = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8), Inches(5.75), Inches(5.1))
    c_left.fill.solid()
    c_left.fill.fore_color.rgb = COLOR_CARD
    c_left.line.color.rgb = COLOR_PRIMARY
    tf_l = c_left.text_frame
    tf_l.word_wrap = True

    p_l1 = tf_l.paragraphs[0]
    p_l1.text = "⚖️ 4-Pathway Smart Selling Engine"
    p_l1.font.size = Pt(17)
    p_l1.font.bold = True
    p_l1.font.color.rgb = COLOR_PRIMARY

    p_l2 = tf_l.add_paragraph()
    p_l2.text = "Deterministically computes Net In-Hand Realization per quintal:"
    p_l2.font.size = Pt(12)
    p_l2.font.color.rgb = COLOR_MUTED

    p_paths = [
        "1. Immediate Local APMC Sale: Gross - (Local Freight + Handling + 1.5% Mandi Cess)",
        "2. Cold Storage & Sell Later: Bhavishya 30d Forecast - (Daily Rent + Round-trip Fare + Cess)",
        "3. Village Pooled Vehicle: Metro APMC Price - (Shared Proportional Fare + Cess)",
        "4. Direct Wholesale Buyer (Green Mandi): Direct B2B Rate - 1% Escrow Fee (Zero Mandi Cess)"
    ]
    for p in p_paths:
        p_item = tf_l.add_paragraph()
        p_item.text = "• " + p
        p_item.font.size = Pt(11.5)
        p_item.font.color.rgb = COLOR_DARK

    p_l3 = tf_l.add_paragraph()
    p_l3.text = "\n✔ Automatically highlights 'Highest Net Return' badge with 100% transparent cost disclosure."
    p_l3.font.size = Pt(11.5)
    p_l3.font.bold = True
    p_l3.font.color.rgb = COLOR_SECONDARY

    # Right Card: Village Pooling & QR Passport
    c_right = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.75), Inches(1.8), Inches(5.75), Inches(5.1))
    c_right.fill.solid()
    c_right.fill.fore_color.rgb = COLOR_CARD
    c_right.line.color.rgb = COLOR_SECONDARY
    tf_r = c_right.text_frame
    tf_r.word_wrap = True

    p_r1 = tf_r.paragraphs[0]
    p_r1.text = "🚛 Village Pooling & QR Passport"
    p_r1.font.size = Pt(17)
    p_r1.font.bold = True
    p_r1.font.color.rgb = COLOR_SECONDARY

    p_r_points = [
        "Proportional Fair-Share Fare:\nFarmer Fare = Total Vehicle Fare × (Lot Weight / Total Pooled Weight)\nExample: A tempo costs ₹1,500. 5 farmers pool 1,500 kg. A farmer with 300 kg pays ₹300 instead of ₹1,500 (80% Savings!).",
        "Strict Capacity Protection:\nLive capacity validation prevents overbooking beyond vehicle rated payload.",
        "Anti-Theft Dual OTP Handshake:\n6-digit Pickup OTP at village square + 6-digit Delivery OTP at destination mandi.",
        "Cryptographic QR Crop Passport:\nSHA-256 Digital Seal: SHA-256(LotID || Phone || Crop || Weight || Date || Quality).\nMasked phone display protects farmer privacy while maintaining provenance."
    ]
    for pt in p_r_points:
        p_item = tf_r.add_paragraph()
        p_item.text = "• " + pt
        p_item.font.size = Pt(11.5)
        p_item.font.color.rgb = COLOR_DARK

    # -------------------------------------------------------------
    # SLIDE 5: Innovation 2 — Bhavishya-Setu (Mandi Forecasting)
    # -------------------------------------------------------------
    s5 = prs.slides.add_slide(blank_layout)
    add_header(s5, "Bhavishya-Setu: Holt-Winters Machine Learning & Price Arbitrage", "FLAGSHIP INNOVATION 2")

    box5_1 = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8), Inches(3.78), Inches(5.1))
    box5_1.fill.solid()
    box5_1.fill.fore_color.rgb = COLOR_WHITE
    box5_1.line.color.rgb = COLOR_PRIMARY
    tf5_1 = box5_1.text_frame
    tf5_1.word_wrap = True
    p5_1 = tf5_1.paragraphs[0]
    p5_1.text = "🧠 Forecasting Model"
    p5_1.font.size = Pt(16)
    p5_1.font.bold = True
    p5_1.font.color.rgb = COLOR_PRIMARY

    m_desc = (
        "• Holt-Winters Double Exponential Smoothing with additive linear trend.\n\n"
        "• Level Update:\nLt = α Yt + (1-α)(Lt-1 + Tt-1)\n(α = 0.35 weights recent arrivals)\n\n"
        "• Trend Velocity Update:\nTt = β (Lt - Lt-1) + (1-β)Tt-1\n(β = 0.15 captures directional shift)\n\n"
        "• Damped Forecast Horizon:\nPrevents runaway divergence with volume multipliers for high-trading mandi auction days."
    )
    p = tf5_1.add_paragraph()
    p.text = m_desc
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_DARK

    box5_2 = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(4.78), Inches(1.8), Inches(3.78), Inches(5.1))
    box5_2.fill.solid()
    box5_2.fill.fore_color.rgb = COLOR_WHITE
    box5_2.line.color.rgb = COLOR_GOLD
    tf5_2 = box5_2.text_frame
    tf5_2.word_wrap = True
    p5_2 = tf5_2.paragraphs[0]
    p5_2.text = "📊 Statistical Validation"
    p5_2.font.size = Pt(16)
    p5_2.font.bold = True
    p5_2.font.color.rgb = COLOR_GOLD

    v_desc = (
        "• Backtested on Karnataka AGMARKNET daily time-series data.\n\n"
        "• Model Accuracy Metrics:\n"
        "  - RMSE: ~0.62 ₹/kg\n"
        "  - MAPE: ~4.12% accuracy error\n"
        "  - R² Score: ~0.942 (Strong correlation)\n\n"
        "• 95% Confidence Intervals:\n"
        "  Interval = Ŷ ± (1.96 × SEh)\n"
        "  Displays upper and lower bounds on interactive mobile charts."
    )
    p = tf5_2.add_paragraph()
    p.text = v_desc
    p.font.size = Pt(11.5)
    p.font.color.rgb = COLOR_DARK

    box5_3 = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(8.75), Inches(1.8), Inches(3.78), Inches(5.1))
    box5_3.fill.solid()
    box5_3.fill.fore_color.rgb = COLOR_WHITE
    box5_3.line.color.rgb = COLOR_SECONDARY
    tf5_3 = box5_3.text_frame
    tf5_3.word_wrap = True
    p5_3 = tf5_3.paragraphs[0]
    p5_3.text = "⚖️ Economic Decision"
    p5_3.font.size = Pt(16)
    p5_3.font.bold = True
    p5_3.font.color.rgb = COLOR_SECONDARY

    e_desc = (
        "Considers storage cost + quality degradation loss:\n\n"
        "• 🟢 HOLD CROP (Bullish > +3.0%):\n"
        "  Net gain > ₹80/qtl after cold storage fees. Recommends optimal hold days.\n\n"
        "• 🔴 SELL NOW (Bearish < -3.0%):\n"
        "  Projected price drop. Immediate liquidation advised to prevent losses.\n\n"
        "• 🟡 SELL STEADY (-3% to +3%):\n"
        "  Stable market. Liquidate in balanced weekly batches."
    )
    p = tf5_3.add_paragraph()
    p.text = e_desc
    p.font.size = Pt(11.5)
    p.font.color.rgb = COLOR_DARK

    # -------------------------------------------------------------
    # SLIDE 6: Innovation 3 — Satya-Ledger (Anti-Fraud Contracts)
    # -------------------------------------------------------------
    s6 = prs.slides.add_slide(blank_layout)
    add_header(s6, "Satya-Ledger: Anti-Fraud Contracts & Hardware Biometrics", "FLAGSHIP INNOVATION 3")

    steps = [
        ("1. Voice Agreement", "Farmer and buyer record a 15s audio consent note in Kannada, Hindi, or English. AI synthesizes a clear bilingual contract statement."),
        ("2. Hardware Biometrics", "Server issues a 5-minute cryptographic nonce challenge (CHAL-XXXX). Verified via phone fingerprint / Face sensor (WebAuthn / LocalAuth)."),
        ("3. SHA-256 Tamper Seal", "Computes SHA-256 hash of raw audio bytes + metadata. 1-tap verification flags: 'VALID ✅' or 'TAMPERED ❌ (CHECKSUM_MISMATCH)'."),
        ("4. Legal Certificate PDF", "Generates bank-ready PDF certificate with Karnataka/Ashoka emblem, QR code, and bilingual clauses under Section 65B Indian IT Act 2000.")
    ]

    for i, (st_t, st_d) in enumerate(steps):
        x = Inches(0.8 + i * 2.95)
        y = Inches(1.8)
        card = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(2.8), Inches(4.2))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_CARD
        card.line.color.rgb = COLOR_PRIMARY
        card.line.width = Pt(1.5)

        tf = card.text_frame
        tf.word_wrap = True

        p1 = tf.paragraphs[0]
        p1.text = st_t
        p1.font.size = Pt(14)
        p1.font.bold = True
        p1.font.color.rgb = COLOR_PRIMARY

        p2 = tf.add_paragraph()
        p2.text = "\n" + st_d
        p2.font.size = Pt(11.5)
        p2.font.color.rgb = COLOR_DARK

    # Bottom legal badge
    l_card = s6.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.8))
    l_card.fill.solid()
    l_card.fill.fore_color.rgb = RGBColor(236, 253, 245)
    l_card.line.color.rgb = COLOR_SECONDARY
    tf_lc = l_card.text_frame
    p_lc = tf_lc.paragraphs[0]
    p_lc.text = "🏛️ Legal Enforceability & DPDP Act 2023 Compliance:"
    p_lc.font.size = Pt(11.5)
    p_lc.font.bold = True
    p_lc.font.color.rgb = COLOR_SECONDARY
    p_lc2 = tf_lc.add_paragraph()
    p_lc2.text = "Admissible in Indian civil courts under Section 65B. Audio recordings can be purged upon request (Right-to-be-Forgotten) while the immutable SHA-256 seal remains permanently in the ledger."
    p_lc2.font.size = Pt(10.5)
    p_lc2.font.color.rgb = COLOR_DARK

    # -------------------------------------------------------------
    # SLIDE 7: Innovation 4 — Green Mandi & Connect Hub
    # -------------------------------------------------------------
    s7 = prs.slides.add_slide(blank_layout)
    add_header(s7, "Green Mandi & Connect Services: Direct Trade & Cold Logistics", "MARKETPLACE & INFRASTRUCTURE")

    box7_1 = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8), Inches(3.78), Inches(5.1))
    box7_1.fill.solid()
    box7_1.fill.fore_color.rgb = COLOR_CARD
    box7_1.line.color.rgb = COLOR_PRIMARY
    tf7_1 = box7_1.text_frame
    tf7_1.word_wrap = True
    p7_1 = tf7_1.paragraphs[0]
    p7_1.text = "🏪 Green Mandi"
    p7_1.font.size = Pt(16)
    p7_1.font.bold = True
    p7_1.font.color.rgb = COLOR_PRIMARY

    gm_desc = (
        "• 0% Middleman Commission:\n"
        "  100% of the agreed crop price is credited directly to the farmer.\n\n"
        "• Instant Demand Match-Selling:\n"
        "  Retailers & food processors post urgent buying demands (e.g. 2,000 kg Potatoes for Dharwad Food Processing). Farmers sell with 1 tap.\n\n"
        "• Protected UPI Escrow:\n"
        "  Funds are locked in escrow upon order and released to farmer instantly when the 6-digit delivery OTP is confirmed at weighbridge."
    )
    p = tf7_1.add_paragraph()
    p.text = gm_desc
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_DARK

    box7_2 = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(4.78), Inches(1.8), Inches(3.78), Inches(5.1))
    box7_2.fill.solid()
    box7_2.fill.fore_color.rgb = COLOR_CARD
    box7_2.line.color.rgb = COLOR_SECONDARY
    tf7_2 = box7_2.text_frame
    tf7_2.word_wrap = True
    p7_2 = tf7_2.paragraphs[0]
    p7_2.text = "❄️ Storage Connect"
    p7_2.font.size = Pt(16)
    p7_2.font.bold = True
    p7_2.font.color.rgb = COLOR_SECONDARY

    sc_desc = (
        "• Certified Facilities Across Karnataka:\n"
        "  Hubballi, Dharwad, Belagavi, Byadgi, Kolar cold rooms.\n\n"
        "• Zero-Overbooking Engine:\n"
        "  Available = Total - Stored - Reserved.\n"
        "  Strict concurrency locking prevents duplicate bookings.\n\n"
        "• Digital Chamber Tags:\n"
        "  Farmers track stored produce: Chamber A / Rack 01 / Floor 1.\n\n"
        "• Flexible Release:\n"
        "  1-tap release to Self, Buyer, or Transporter when prices peak."
    )
    p = tf7_2.add_paragraph()
    p.text = sc_desc
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_DARK

    box7_3 = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(8.75), Inches(1.8), Inches(3.78), Inches(5.1))
    box7_3.fill.solid()
    box7_3.fill.fore_color.rgb = COLOR_CARD
    box7_3.line.color.rgb = COLOR_GOLD
    tf7_3 = box7_3.text_frame
    tf7_3.word_wrap = True
    p7_3 = tf7_3.paragraphs[0]
    p7_3.text = "🚛 Transport Connect"
    p7_3.font.size = Pt(16)
    p7_3.font.bold = True
    p7_3.font.color.rgb = COLOR_GOLD

    tc_desc = (
        "• Verified Rural Fleet:\n"
        "  Tata Ace (1.5T), Bolero (2.0T), Dost (2.5T), Eicher (5.0T), Reefer Van (4.0T).\n\n"
        "• Transparent Tariff Calculator:\n"
        "  Fare = Base + (Distance × Rate) + Labor.\n\n"
        "• Live GPS Telemetry:\n"
        "  Haversine distance calculation, milestone updates, and speed tracking.\n\n"
        "• Digital Weighbridge POD:\n"
        "  Driver uploads verified slip number and actual weight for audit."
    )
    p = tf7_3.add_paragraph()
    p.text = tc_desc
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_DARK

    # -------------------------------------------------------------
    # SLIDE 8: Technical Architecture & ₹0 Stack
    # -------------------------------------------------------------
    s8 = prs.slides.add_slide(blank_layout)
    add_header(s8, "Technical Architecture: ₹0 Stack, Offline-First & Production-Ready", "SYSTEM ARCHITECTURE")

    tech_cards = [
        ("📱 Frontend (React Native & Expo Router)", [
            "Cross-Platform: Runs seamlessly on Android APK, iOS, and Web (React Native Web).",
            "Hardware Sensors: Expo LocalAuthentication for fingerprint scanning & Expo Audio for voice recording.",
            "Multilingual i18n: Dynamic LanguageContext (Kannada, Hindi, English).",
            "Design: Responsive mobile & desktop cards, custom SVG QR codes, and dark/light modes."
        ]),
        ("⚡ Backend (FastAPI & Python 3.12)", [
            "High Performance: Asynchronous REST endpoints (65+ audited APIs) under 35ms response time.",
            "Machine Learning: Holt-Winters double exponential smoothing with dynamic damping factors.",
            "Security: SHA-256 cryptographic hashing, HMAC nonce authentication challenges.",
            "Document Engine: ReportLab dynamic PDF generation with embedded SVG QR codes."
        ]),
        ("🗄️ Database & Offline Architecture (₹0 Stack)", [
            "SQLite 3 with WAL Mode (Write-Ahead Logging) & 30-second busy timeout for high concurrency.",
            "Relational Schema: 15+ normalized tables with foreign keys and cascade integrity.",
            "Zero Cloud Cost: Operates 100% on local hardware/edge nodes without expensive third-party SaaS fees.",
            "Open Data Integration: Open-Meteo weather API + Nominatim reverse geocoding."
        ])
    ]

    for i, (tc_title, tc_bullets) in enumerate(tech_cards):
        y = Inches(1.8 + i * 1.7)
        card = s8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), y, Inches(11.733), Inches(1.55))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_CARD
        card.line.color.rgb = COLOR_PRIMARY
        tf = card.text_frame
        tf.word_wrap = True

        p1 = tf.paragraphs[0]
        p1.text = tc_title
        p1.font.size = Pt(14)
        p1.font.bold = True
        p1.font.color.rgb = COLOR_PRIMARY

        for b in tc_bullets:
            p = tf.add_paragraph()
            p.text = "• " + b
            p.font.size = Pt(11)
            p.font.color.rgb = COLOR_DARK

    # -------------------------------------------------------------
    # SLIDE 9: Live Prototype Demonstration Flow
    # -------------------------------------------------------------
    s9 = prs.slides.add_slide(blank_layout)
    add_header(s9, "Live Prototype Demonstration Script (3-Minute Flow)", "JUDGES DEMONSTRATION")

    demo_steps = [
        ("Step 1 (0:00 - 0:30)", "Home Dashboard & Kannada i18n", "• Show clean, farmer-friendly dashboard with live Dharwad weather.\n• Switch language to 'ಕನ್ನಡ' — all headers, voice prompts, and categories translate instantly."),
        ("Step 2 (0:30 - 1:00)", "Bhavishya-Setu Price Forecast", "• Select Tomato / Dharwad APMC.\n• Show 15-day AI forecast with 95% confidence bands and 'HOLD CROP' advice.\n• Compare with Bengaluru (+20%) to highlight price arbitrage."),
        ("Step 3 (1:00 - 1:45)", "Harvest Rescue & Village Pooling", "• Register a 500 kg Tomato harvest lot.\n• Decision Engine evaluates 4 paths and highlights highest net profit.\n• Join Village Pool (Tata Ace) — show fare drop from ₹1,500 to ₹300!"),
        ("Step 4 (1:45 - 2:30)", "Satya-Ledger Voice Contract", "• Record 15-second voice deal in Kannada.\n• Authenticate via device fingerprint sensor.\n• Generate instant SHA-256 seal & open Sec 65B legal PDF certificate with QR."),
        ("Step 5 (2:30 - 3:00)", "Green Mandi & Kisan Card", "• Accept buyer bid with 0% middleman cut.\n• Show dynamic dual-mode Kisan Card with live backend verification URL.")
    ]

    for i, (ds_t, ds_sub, ds_desc) in enumerate(demo_steps):
        col = i % 3
        row = i // 3
        x = Inches(0.8 + col * 3.95)
        y = Inches(1.8 + row * 2.6)

        card = s9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(3.78), Inches(2.4))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_WHITE
        card.line.color.rgb = COLOR_SECONDARY
        card.line.width = Pt(1.5)

        tf = card.text_frame
        tf.word_wrap = True

        p1 = tf.paragraphs[0]
        p1.text = ds_t
        p1.font.size = Pt(12)
        p1.font.bold = True
        p1.font.color.rgb = COLOR_GOLD

        p2 = tf.add_paragraph()
        p2.text = ds_sub
        p2.font.size = Pt(13)
        p2.font.bold = True
        p2.font.color.rgb = COLOR_PRIMARY

        p3 = tf.add_paragraph()
        p3.text = "\n" + ds_desc
        p3.font.size = Pt(10.5)
        p3.font.color.rgb = COLOR_DARK

    # -------------------------------------------------------------
    # SLIDE 10: Impact, Scalability & Conclusion
    # -------------------------------------------------------------
    s10 = prs.slides.add_slide(blank_layout)
    add_header(s10, "Economic Impact, Scalability & Roadmap", "IMPACT & CONCLUSION")

    metrics = [
        ("40% - 80%", "Transit Cost Reduction", "Smallholders save up to 80% on logistics via village pooling (Tata Ace / Bolero)"),
        ("₹0", "Middleman Cut", "Green Mandi passes 100% of the crop base price directly to the farmer via UPI escrow"),
        ("100%", "Legal Contract Backing", "Zero repudiation or payment reneging with Sec 65B IT Act certified voice agreements"),
        ("31 Districts", "Statewide Scalability", "Easily configured for all 31 Karnataka APMCs and national e-NAM integration")
    ]

    for i, (m_val, m_title, m_desc) in enumerate(metrics):
        x = Inches(0.8 + i * 2.95)
        y = Inches(1.8)
        card = s10.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(2.8), Inches(3.0))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_DARK
        card.line.color.rgb = COLOR_PRIMARY
        card.line.width = Pt(1.5)

        tf = card.text_frame
        tf.word_wrap = True

        p1 = tf.paragraphs[0]
        p1.text = m_val
        p1.font.size = Pt(28)
        p1.font.bold = True
        p1.font.color.rgb = RGBColor(167, 243, 208)
        p1.alignment = PP_ALIGN.CENTER

        p2 = tf.add_paragraph()
        p2.text = m_title
        p2.font.size = Pt(13)
        p2.font.bold = True
        p2.font.color.rgb = COLOR_GOLD
        p2.alignment = PP_ALIGN.CENTER

        p3 = tf.add_paragraph()
        p3.text = "\n" + m_desc
        p3.font.size = Pt(11)
        p3.font.color.rgb = COLOR_WHITE
        p3.alignment = PP_ALIGN.CENTER

    # Final wrap banner
    c_banner = s10.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(5.1), Inches(11.733), Inches(1.8))
    c_banner.fill.solid()
    c_banner.fill.fore_color.rgb = COLOR_PRIMARY
    c_banner.line.color.rgb = COLOR_PRIMARY

    tf_cb = c_banner.text_frame
    tf_cb.word_wrap = True

    p_cb = tf_cb.paragraphs[0]
    p_cb.text = "🌾 Gram-Setu AI — HackWarts 2026 Evaluation"
    p_cb.font.size = Pt(18)
    p_cb.font.bold = True
    p_cb.font.color.rgb = COLOR_WHITE

    p_cb2 = tf_cb.add_paragraph()
    p_cb2.text = "Gram-Setu AI is ready for live evaluation. We welcome questions, scrutiny, and technical deep-dives from the esteemed judges of HackWarts 2026!"
    p_cb2.font.size = Pt(13)
    p_cb2.font.color.rgb = RGBColor(220, 252, 231)

    output_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "GramSetu_AI_HackWarts_2026_Final_Evaluation.pptx"))
    prs.save(output_path)
    print(f"SUCCESS: Presentation saved to {output_path}")

if __name__ == "__main__":
    create_deck()
