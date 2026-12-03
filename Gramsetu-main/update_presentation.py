import sys
import copy
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

def update_presentation():
    input_path = 'GramSetu-AI Phase 1.pptx'
    output_path = 'GRAM_SETU_AI_UPDATED_MAJOR_PROJECT_PRESENTATION.pptx'
    
    prs = Presentation(input_path)
    print(f"Loaded {input_path} with {len(prs.slides)} slides.")
    
    # Theme colors
    COLOR_DARK_GREEN = RGBColor(0x2E, 0x7D, 0x32)
    COLOR_LIGHT_GREEN = RGBColor(0xE8, 0xF5, 0xE9)
    COLOR_AMBER_BG = RGBColor(0xFF, 0xF8, 0xE1)
    COLOR_AMBER_BORDER = RGBColor(0xF9, 0xA8, 0x25)
    COLOR_WHITE = RGBColor(0xFF, 0xFF, 0xFF)
    COLOR_BLACK = RGBColor(0x00, 0x00, 0x00)
    COLOR_DARK_TEXT = RGBColor(0x21, 0x21, 0x21)
    
    # -------------------------------------------------------------
    # SLIDE 1: Title Slide
    # -------------------------------------------------------------
    s1 = prs.slides[0]
    print("Updating Slide 1...")
    
    # Shape 3: Header TextBox 17
    # Update "Department of Computer Science and Design" -> "Department of Computer Science and Engineering (Artificial Intelligence and Machine Learning)"
    tb_header = s1.shapes[3]
    if tb_header.has_text_frame:
        tf = tb_header.text_frame
        tf.clear()
        p0 = tf.paragraphs[0]
        p0.alignment = PP_ALIGN.CENTER
        r0 = p0.add_run()
        r0.text = "S.D.M. Jainmatt Trust®"
        r0.font.bold = True
        r0.font.size = Pt(14)
        r0.font.name = "Bookman Old Style"
        
        p1 = tf.add_paragraph()
        p1.alignment = PP_ALIGN.CENTER
        r1 = p1.add_run()
        r1.text = "A.G.M RURAL COLLEGE OF ENGINEERING AND TECHNOLOGY, VARUR."
        r1.font.bold = True
        r1.font.size = Pt(14)
        r1.font.name = "Bookman Old Style"
        
        p2 = tf.add_paragraph()
        p2.alignment = PP_ALIGN.CENTER
        r2 = p2.add_run()
        r2.text = "(Approved by AICTE, New Delhi & Affiliated to Visvesvaraya Technological University, Belagavi)"
        r2.font.bold = True
        r2.font.size = Pt(11)
        r2.font.name = "Bookman Old Style"
        
        p3 = tf.add_paragraph()
        p3.alignment = PP_ALIGN.CENTER
        r3 = p3.add_run()
        r3.text = "Accredited by NAAC B++"
        r3.font.bold = True
        r3.font.size = Pt(11)
        r3.font.name = "Bookman Old Style"
        
        p4 = tf.add_paragraph()
        p4.alignment = PP_ALIGN.CENTER
        r4 = p4.add_run()
        r4.text = "Department of Computer Science and Engineering (Artificial Intelligence and Machine Learning)"
        r4.font.bold = True
        r4.font.size = Pt(12)
        r4.font.name = "Times New Roman"
        r4.font.color.rgb = COLOR_DARK_GREEN

    # Shape 1: Title 1
    title_s1 = s1.shapes[1]
    if title_s1.has_text_frame:
        tf = title_s1.text_frame
        tf.clear()
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        
        r_lead = p.add_run()
        r_lead.text = "Major Project Presentation on\n"
        r_lead.font.size = Pt(22)
        r_lead.font.bold = True
        r_lead.font.name = "Times New Roman"
        
        r_title = p.add_run()
        r_title.text = "‘GRAM-SETU AI’"
        r_title.font.size = Pt(36)
        r_title.font.bold = True
        r_title.font.name = "Bookman Old Style"
        r_title.font.color.rgb = COLOR_DARK_GREEN

    # Shape 0: Subtitle 2
    sub_s1 = s1.shapes[0]
    if sub_s1.has_text_frame:
        tf = sub_s1.text_frame
        tf.clear()
        
        p0 = tf.paragraphs[0]
        p0.alignment = PP_ALIGN.CENTER
        r0 = p0.add_run()
        r0.text = "An AI-Powered Smart Agricultural Assistance and Post-Harvest Management Platform"
        r0.font.size = Pt(16)
        r0.font.bold = True
        r0.font.name = "Times New Roman"
        
        p1 = tf.add_paragraph()
        p1.alignment = PP_ALIGN.CENTER
        r1 = p1.add_run()
        r1.text = "Under The Guidance of:"
        r1.font.size = Pt(15)
        r1.font.bold = True
        r1.font.name = "Times New Roman"
        
        p2 = tf.add_paragraph()
        p2.alignment = PP_ALIGN.CENTER
        r2 = p2.add_run()
        r2.text = "Prof. Preeti Sawant"
        r2.font.size = Pt(17)
        r2.font.bold = True
        r2.font.name = "Times New Roman"
        r2.font.color.rgb = COLOR_DARK_GREEN
        
        p3 = tf.add_paragraph()
        p3.alignment = PP_ALIGN.CENTER
        r3 = p3.add_run()
        r3.text = "Assistant Professor\nDepartment of Computer Science and Engineering (Artificial Intelligence and Machine Learning)\nAcademic Year: 2026–2027"
        r3.font.size = Pt(13)
        r3.font.name = "Times New Roman"

    # Shape 6: Google Shape;1854;p27 (Submitted by)
    team_s1 = s1.shapes[6]
    if team_s1.has_text_frame:
        tf = team_s1.text_frame
        tf.clear()
        
        p0 = tf.paragraphs[0]
        p0.alignment = PP_ALIGN.LEFT
        r0 = p0.add_run()
        r0.text = "Submitted by:"
        r0.font.size = Pt(17)
        r0.font.bold = True
        r0.font.name = "Times New Roman"
        
        members = [
            ("Ms. Samanvita Dharwadkar", "2AV23CI021"),
            ("Ms. Saima Saikaldar", "2AV22CI022"),
            ("Mr. Sumit Raikar", "2AV22CI027")
        ]
        for name, usn in members:
            p = tf.add_paragraph()
            p.alignment = PP_ALIGN.LEFT
            r = p.add_run()
            r.text = f"{name:<30} {usn}"
            r.font.size = Pt(15)
            r.font.name = "Times New Roman"

    # -------------------------------------------------------------
    # SLIDE 2: Contents
    # -------------------------------------------------------------
    s2 = prs.slides[1]
    print("Updating Slide 2...")
    s2.shapes[0].text_frame.text = "Contents"
    s2.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s2.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(32)
    s2.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True
    
    tf2 = s2.shapes[1].text_frame
    tf2.clear()
    topics = [
        "1. Introduction & Agricultural Challenges",
        "2. Literature Survey & Review (Comparative Analysis & Research Gap)",
        "3. Problem Statement",
        "4. Project Objectives",
        "5. Proposed Four-Tier System Architecture",
        "6. Operational Methodology & Harvest Rescue Decision Flow",
        "7. Current Implementation Progress & Module Status",
        "8. Future Scope & Roadmap",
        "9. Conclusion",
        "10. References (Tools & Research Literature)"
    ]
    for idx, top in enumerate(topics):
        p = tf2.paragraphs[0] if idx == 0 else tf2.add_paragraph()
        p.space_after = Pt(6)
        r = p.add_run()
        r.text = top
        r.font.size = Pt(18)
        r.font.name = "Times New Roman"
        if idx in (0, 1, 4, 5, 6):
            r.font.bold = True

    # -------------------------------------------------------------
    # SLIDE 3: Introduction
    # -------------------------------------------------------------
    s3 = prs.slides[2]
    print("Updating Slide 3...")
    s3.shapes[0].text_frame.text = "Introduction"
    s3.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s3.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(32)
    s3.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True
    
    tf3 = s3.shapes[1].text_frame
    tf3.clear()
    
    def add_bullet(tf, text, is_header=False, font_size=16, space_after=4, bold=False, color=None):
        p = tf.paragraphs[0] if len(tf.paragraphs) == 1 and tf.paragraphs[0].text == "" else tf.add_paragraph()
        p.space_after = Pt(space_after)
        r = p.add_run()
        r.text = text
        r.font.name = "Times New Roman"
        r.font.size = Pt(font_size)
        r.font.bold = is_header or bold
        if color:
            r.font.color.rgb = color
        elif is_header:
            r.font.color.rgb = COLOR_DARK_GREEN

    add_bullet(tf3, "Agricultural Challenges Confronting Small & Marginal Farmers:", is_header=True, font_size=18, space_after=4)
    add_bullet(tf3, "• Severe Price Volatility: Unpredictable APMC mandi prices force reliance on commission agents.", font_size=15)
    add_bullet(tf3, "• Post-Harvest Perishability & Spoilage: 15%–25% horticultural losses trigger distress liquidation.", font_size=15)
    add_bullet(tf3, "• Prohibitive Independent Transport: Dedicated vehicle hire (₹1,200–₹1,500) is unviable for small loads.", font_size=15)
    add_bullet(tf3, "• Inadequate Storage & Buyer Access: Lack of storage-cost insight and direct market access.", font_size=15)
    add_bullet(tf3, "• Informal Contracts & Language Barrier: Verbal agreements cause payment defaults; English apps alienate.", font_size=15, space_after=8)

    add_bullet(tf3, "GRAM-SETU AI: Unified Post-Harvest Platform From Harvest to Market:", is_header=True, font_size=18, space_after=4)
    add_bullet(tf3, "• Harvest Rescue AI (Core Innovation): Multi-channel net-yield engine (sell now vs. store & sell).", font_size=15, bold=True)
    add_bullet(tf3, "• Village Logistics Freight Pooling: Shared Tata Ace transport (1,500 kg limit) slashing freight by 30%–60%.", font_size=15)
    add_bullet(tf3, "• Bhavishya Setu & Swar Setu: Time-series APMC forecasting & hands-free Kannada voice assistant.", font_size=15)
    add_bullet(tf3, "• Green Mandi & Satya Ledger: Direct farmer-to-buyer trade and SHA-256 tamper-evident contracts.", font_size=15)
    add_bullet(tf3, "Expected Impact: Maximize net farmer returns, curb post-harvest losses, and ensure market transparency.", is_header=True, font_size=16, space_after=2, color=COLOR_DARK_GREEN)

    # -------------------------------------------------------------
    # SLIDE 4: Literature Survey & Review
    # -------------------------------------------------------------
    s4 = prs.slides[3]
    print("Updating Slide 4...")
    s4.shapes[0].text_frame.text = "Literature Survey & Review"
    s4.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s4.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(32)
    s4.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True
    
    # Table shape: Shape 1
    tbl_shape = s4.shapes[1]
    table = tbl_shape.table
    
    # Header
    table.cell(0, 0).text = "System / Platform"
    table.cell(0, 1).text = "Main Function / Offers"
    table.cell(0, 2).text = "Key Limitation / Identified Gap"
    
    # Rows
    row_data = [
        ("eNAM", "Digital agricultural marketplace for mandi trade", "Primarily supports organized APMC mandi trading; does not provide village-level post-harvest pooling or transport coordination."),
        ("PM-KISAN Portal", "Government financial assistance & farmer registry", "Focuses on scheme benefit distribution rather than integrated harvest decision-making, storage, or market logistics."),
        ("Kisan Suvidha", "Agricultural information, weather & farming advisory", "Advisory only; does not provide an integrated harvest pooling, storage cost evaluation, or direct selling workflow."),
        ("AgriMarket", "Agricultural mandi price information & daily rates", "Displays static mandi prices; lacks predictive price forecasting, storage-cost comparisons, or direct buyer matching.")
    ]
    for r_idx, (sys_name, offers, limits) in enumerate(row_data):
        table.cell(r_idx + 1, 0).text = sys_name
        table.cell(r_idx + 1, 1).text = offers
        table.cell(r_idx + 1, 2).text = limits

    # Format table cells font sizes & colors
    for r_idx, row in enumerate(table.rows):
        for c_idx, cell in enumerate(row.cells):
            for p in cell.text_frame.paragraphs:
                p.alignment = PP_ALIGN.LEFT if c_idx > 0 else PP_ALIGN.CENTER
                for r in p.runs:
                    r.font.name = "Times New Roman"
                    if r_idx == 0:
                        r.font.size = Pt(13)
                        r.font.bold = True
                        r.font.color.rgb = COLOR_WHITE
                    else:
                        r.font.size = Pt(11)
                        if c_idx == 0:
                            r.font.bold = True

    # Shape 2: Box 11 (Research Gap)
    box_gap = s4.shapes[2]
    if box_gap.has_text_frame:
        tf_gap = box_gap.text_frame
        tf_gap.clear()
        
        p_hdr = tf_gap.paragraphs[0]
        p_hdr.alignment = PP_ALIGN.CENTER
        r_hdr = p_hdr.add_run()
        r_hdr.text = "Research Gap & Project Motivation"
        r_hdr.font.name = "Times New Roman"
        r_hdr.font.size = Pt(13)
        r_hdr.font.bold = True
        r_hdr.font.color.rgb = RGBColor(0xBF, 0x36, 0x0C)
        
        p_body1 = tf_gap.add_paragraph()
        p_body1.alignment = PP_ALIGN.LEFT
        r_b1 = p_body1.add_run()
        r_b1.text = "Existing agricultural platforms provide individual services such as market information, digital trading, weather updates and government scheme assistance. However, farmers still need to coordinate several separate services when deciding how to sell harvested produce, access storage, find buyers and arrange affordable transportation."
        r_b1.font.name = "Times New Roman"
        r_b1.font.size = Pt(10.5)
        
        p_body2 = tf_gap.add_paragraph()
        p_body2.alignment = PP_ALIGN.LEFT
        r_b2 = p_body2.add_run()
        r_b2.text = "There is a need for an integrated, farmer-friendly platform that connects agricultural price intelligence, post-harvest selling decisions, village-level transport pooling, direct buyer discovery, storage coordination, multilingual voice assistance and secure digital agreements. GRAM-SETU AI addresses this identified integration gap through a unified agricultural assistance and post-harvest management platform."
        r_b2.font.name = "Times New Roman"
        r_b2.font.size = Pt(10.5)
        r_b2.font.bold = True

    # -------------------------------------------------------------
    # SLIDE 5: Problem Statement
    # -------------------------------------------------------------
    s5 = prs.slides[4]
    print("Updating Slide 5...")
    s5.shapes[0].text_frame.text = "Problem Statement"
    s5.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s5.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(32)
    s5.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True
    
    tf5 = s5.shapes[1].text_frame
    tf5.clear()
    
    add_bullet(tf5, "Key Vulnerabilities in the Post-Harvest Agricultural Chain:", is_header=True, font_size=18, space_after=4)
    add_bullet(tf5, "• Distress Selling: Farmers liquidate crops below fair value without real-time APMC price intelligence.", font_size=15)
    add_bullet(tf5, "• Middlemen Dominance: Multi-tier commission agents extract up to 20%–30% of final produce value.", font_size=15)
    add_bullet(tf5, "• Post-Harvest Spoilage: 15%–25% perishable loss due to absent cold storage guidance and cost evaluation.", font_size=15)
    add_bullet(tf5, "• Logistics Inefficiencies: High cost of hiring independent vehicles isolates smallholder produce.", font_size=15)
    add_bullet(tf5, "• Unenforceable Verbal Contracts: Unwritten deals lead to arbitrary deductions and non-payment risks.", font_size=15)
    add_bullet(tf5, "• Digital Exclusion: English/Hindi text-only interfaces exclude semi-literate Kannada cultivators.", font_size=15, space_after=8)
    
    add_bullet(tf5, "Formal Problem Statement:", is_header=True, font_size=18, space_after=4)
    add_bullet(tf5, "“Small and marginal farmers face difficulties in selecting profitable selling opportunities after harvest due to limited market intelligence, inadequate storage access, high transportation expenses, fragmented buyer networks and a lack of coordinated post-harvest services.”", font_size=15, bold=True, color=RGBColor(0x1B, 0x5E, 0x20))

    # -------------------------------------------------------------
    # SLIDE 6: Objectives
    # -------------------------------------------------------------
    s6 = prs.slides[5]
    print("Updating Slide 6...")
    s6.shapes[0].text_frame.text = "Objectives"
    s6.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s6.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(32)
    s6.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True
    
    tf6 = s6.shapes[1].text_frame
    tf6.clear()
    
    add_bullet(tf6, "Primary Objective:", is_header=True, font_size=17, space_after=2)
    add_bullet(tf6, "Develop an integrated AI-powered agricultural assistance and post-harvest management platform.", font_size=15, bold=True, space_after=6)
    
    add_bullet(tf6, "Specific Objectives:", is_header=True, font_size=17, space_after=2)
    objs = [
        "1. Agricultural Price Intelligence: Provide APMC market price intelligence and forecasting (Bhavishya Setu).",
        "2. Harvest Rescue AI: Develop decision support comparing immediate selling vs. storage and delayed selling.",
        "3. Village-Level Logistics Pooling: Enable shared transport under 1,500 kg payload to cut costs by 30%–60%.",
        "4. Direct Agricultural Marketplace: Connect farmers directly with verified buyers through Green Mandi.",
        "5. Storage Facility Discovery: Facilitate discovery, capacity verification, and storage cost computation.",
        "6. Multilingual Voice Interaction: Provide hands-free Kannada, Hindi, and English voice UI via Swar Setu.",
        "7. Tamper-Evident Digital Agreements: Secure crop-sale agreements using SHA-256 hashing (Satya Ledger).",
        "8. Government Welfare Assistance: Guide farmers on relevant government schemes via Sarkar Setu."
    ]
    for obj in objs:
        add_bullet(tf6, obj, font_size=13.5, space_after=3)

    # -------------------------------------------------------------
    # SLIDE 7: Proposed Architecture
    # -------------------------------------------------------------
    s7 = prs.slides[6]
    print("Updating Slide 7...")
    s7.shapes[0].text_frame.text = "Proposed Four-Tier System Architecture"
    s7.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s7.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(28)
    s7.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True
    
    # Box 11: Tier 1
    b11 = s7.shapes[1]
    b11.text_frame.clear()
    p = b11.text_frame.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = "Layer 1: Presentation Layer (Mobile Client - React Native / Expo + TypeScript)\n"
    r.font.bold = True
    r.font.size = Pt(13)
    r.font.color.rgb = COLOR_DARK_GREEN
    r2 = p.add_run()
    r2.text = "Farmer Dashboard  |  Harvest Rescue AI  |  Bhavishya Setu  |  Swar Setu  |  Green Mandi  |  Satya Ledger  |  Sarkar Setu"
    r2.font.size = Pt(11)
    
    # Arrow 12
    s7.shapes[2].text_frame.text = "▼  REST APIs / JSON over HTTPS  ▼"
    s7.shapes[2].text_frame.paragraphs[0].runs[0].font.size = Pt(10)
    s7.shapes[2].text_frame.paragraphs[0].runs[0].font.bold = True
    s7.shapes[2].text_frame.paragraphs[0].runs[0].font.color.rgb = COLOR_DARK_GREEN
    
    # Box 13: Tier 2
    b13 = s7.shapes[3]
    b13.text_frame.clear()
    p = b13.text_frame.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = "Layer 2: Application & Service Layer (Python FastAPI + ASGI Uvicorn)\n"
    r.font.bold = True
    r.font.size = Pt(13)
    r.font.color.rgb = COLOR_DARK_GREEN
    r2 = p.add_run()
    r2.text = "High-Concurrency Async REST APIs  |  Pydantic Schema Validation  |  Modular Routers  |  Business Logic Services"
    r2.font.size = Pt(11)

    # Arrow 14
    s7.shapes[4].text_frame.text = "▼"
    s7.shapes[4].text_frame.paragraphs[0].runs[0].font.size = Pt(12)
    s7.shapes[4].text_frame.paragraphs[0].runs[0].font.bold = True

    # Box 15: Tier 3
    b15 = s7.shapes[5]
    b15.text_frame.clear()
    p = b15.text_frame.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = "Layer 3: Intelligence & Analytics Layer\n"
    r.font.bold = True
    r.font.size = Pt(13)
    r.font.color.rgb = COLOR_DARK_GREEN
    r2 = p.add_run()
    r2.text = "Bhavishya Setu (Holt-Winters Price Forecasting)  |  Harvest Rescue AI (Multi-Channel Decision Engine)\nLogistics Pooling (1,500 kg Payload Optimization)  |  Swar Setu (Multilingual Speech & Intent Engine)"
    r2.font.size = Pt(11)

    # Arrow 16
    s7.shapes[6].text_frame.text = "▼"
    s7.shapes[6].text_frame.paragraphs[0].runs[0].font.size = Pt(12)
    s7.shapes[6].text_frame.paragraphs[0].runs[0].font.bold = True

    # Box 17: Tier 4
    b17 = s7.shapes[7]
    b17.text_frame.clear()
    p = b17.text_frame.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = "Layer 4: Data & Cryptographic Security Layer\n"
    r.font.bold = True
    r.font.size = Pt(13)
    r.font.color.rgb = COLOR_DARK_GREEN
    r2 = p.add_run()
    r2.text = "SQLite Relational DB (ACID, Normalized Schema)  |  SHA-256 Tamper-Proof Audit Trail  |  Firebase Auth"
    r2.font.size = Pt(11)

    # Arrow 18
    s7.shapes[8].text_frame.text = "▼"
    s7.shapes[8].text_frame.paragraphs[0].runs[0].font.size = Pt(12)
    s7.shapes[8].text_frame.paragraphs[0].runs[0].font.bold = True

    # Box 19: External Integrations
    b19 = s7.shapes[9]
    b19.text_frame.clear()
    p = b19.text_frame.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = "External Integrations & Ecosystem Services\n"
    r.font.bold = True
    r.font.size = Pt(13)
    r.font.color.rgb = COLOR_DARK_GREEN
    r2 = p.add_run()
    r2.text = "Karnataka APMC Mandis (9,761 Records)  |  Open-Meteo Weather API  |  Registered Transporters & Cold Storages"
    r2.font.size = Pt(11)

    # Box 20: Future AI Layer
    b20 = s7.shapes[10]
    b20.text_frame.clear()
    p = b20.text_frame.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = "Future Platform Extensions: "
    r.font.bold = True
    r.font.size = Pt(12)
    r2 = p.add_run()
    r2.text = "Agronomic RAG & LLMs  |  Autonomous MCP Agents  |  Offline Edge ML  |  UPI Auto-Escrow"
    r2.font.size = Pt(12)

    # -------------------------------------------------------------
    # SLIDE 8: Methodology
    # -------------------------------------------------------------
    s8 = prs.slides[7]
    print("Updating Slide 8...")
    s8.shapes[0].text_frame.text = "Methodology & Operational Workflows"
    s8.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s8.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(28)
    s8.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True

    flow_boxes = [
        ("1. Farmer Login & Authentication", "Secure mobile phone OTP / hardware biometric verification (120s nonce)."),
        ("2. Service Selection & Data Input", "Select module; input crop, variety, harvest quantity (kg), location, or voice query."),
        ("3. FastAPI Backend Request Processing", "ASGI routing, Pydantic schema validation, and authorization check."),
        ("4. Bhavishya Setu Price Forecasting", "Time-series projection (Holt-Winters) over 7-to-15-day APMC mandi price horizons."),
        ("5. Harvest Rescue Decision Engine", "Comparative net-yield evaluation: Sell Now vs. Cold Storage vs. Freight Pooling vs. Direct."),
        ("6. Shared Logistics Freight Optimization", "Greedy knapsack pooling under 1,500 kg Tata Ace payload capacity limit."),
        ("7. Cryptographic Contract Sealing", "Satya Ledger generates canonical SHA-256 agreement hash and immutable audit log."),
        ("8. Visual Output on Mobile Application", "High-contrast UI displaying net profit comparison, QR lot identity, and booking confirmations.")
    ]
    # Boxes: Shape 1, 3, 5, 7, 9, 11, 13, 15
    box_indices = [1, 3, 5, 7, 9, 11, 13, 15]
    for idx, (title, desc) in enumerate(flow_boxes):
        sh = s8.shapes[box_indices[idx]]
        sh.text_frame.clear()
        p = sh.text_frame.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        r1 = p.add_run()
        r1.text = f"{title}: "
        r1.font.bold = True
        r1.font.size = Pt(12)
        r1.font.color.rgb = COLOR_DARK_GREEN
        r2 = p.add_run()
        r2.text = desc
        r2.font.size = Pt(11)

    # Note Shape 16
    s8.shapes[16].text_frame.text = "Central Innovation: Harvest Rescue AI dynamically coordinates price intelligence, storage feasibility, and village transport."
    s8.shapes[16].text_frame.paragraphs[0].runs[0].font.size = Pt(11.5)
    s8.shapes[16].text_frame.paragraphs[0].runs[0].font.bold = True
    s8.shapes[16].text_frame.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xBF, 0x36, 0x0C)

    # -------------------------------------------------------------
    # SLIDE 9: Current Progress
    # -------------------------------------------------------------
    s9 = prs.slides[8]
    print("Updating Slide 9...")
    s9.shapes[0].text_frame.text = "Current Implementation Progress"
    s9.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s9.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(32)
    s9.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True
    
    tf9 = s9.shapes[1].text_frame
    tf9.clear()
    
    add_bullet(tf9, "Completed (Fully Implemented & Verified):", is_header=True, font_size=16, space_after=3)
    completed_items = [
        "• Mobile Client UI: React Native / Expo + TypeScript across all primary modules (0 compiler errors).",
        "• FastAPI Backend Core: Asynchronous architecture with Pydantic models & modular routers.",
        "• Bhavishya Setu: Holt-Winters forecasting on 9,761 Karnataka APMC records (R² = 0.942, RMSE = ₹0.62).",
        "• Harvest Rescue AI: Multi-option selling decision engine (immediate APMC, storage, pooling, direct).",
        "• Village Logistics Pooling: 1,500 kg payload capacity constraint and proportional cost apportionment.",
        "• Satya Ledger: SHA-256 canonical agreement hashing, 120s biometric nonce, dual OTP verification.",
        "• Automated Backend Verification: 32/32 integration test suite passed (pytest)."
    ]
    for it in completed_items:
        add_bullet(tf9, it, font_size=13, space_after=2)

    add_bullet(tf9, "In Progress (Active Enhancement):", is_header=True, font_size=16, space_after=3, color=RGBColor(0xE6, 0x51, 0x00))
    in_progress_items = [
        "• Swar Setu: Multilingual voice intent processing (Kannada/Hindi) & action confirmation modals.",
        "• Green Mandi: Live counter-bidding negotiation and digital order fulfillment workflows.",
        "• Sarkar Setu: Government scheme eligibility rules and localized scheme application guidance."
    ]
    for it in in_progress_items:
        add_bullet(tf9, it, font_size=13, space_after=2)

    add_bullet(tf9, "Planned (Future Scope):", is_header=True, font_size=16, space_after=3, color=RGBColor(0x37, 0x47, 0x4F))
    add_bullet(tf9, "• Cold-storage IoT telemetry integration, UPI auto-escrow banking, and offline on-device edge ML.", font_size=13, space_after=2)

    # -------------------------------------------------------------
    # SLIDE 10: Future Scope
    # -------------------------------------------------------------
    s10 = prs.slides[9]
    print("Updating Slide 10...")
    s10.shapes[0].text_frame.text = "Future Scope & Platform Roadmap"
    s10.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s10.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(32)
    s10.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True
    
    tf10 = s10.shapes[1].text_frame
    tf10.clear()
    
    add_bullet(tf10, "GramSetu AI Advanced Technological Roadmap:", is_header=True, font_size=17, space_after=4)
    future_items = [
        ("• Retrieval-Augmented Generation (RAG) & LLMs:", "Domain-specific agronomic advisories for pest management & crop cycles."),
        ("• Autonomous AI Agents (MCP-based):", "Intelligent multi-agent coordination for automated buyer bidding & freight negotiation."),
        ("• Explainable AI (XAI):", "Transparent, interpretable visual breakdowns of price trends and decision recommendations."),
        ("• On-Device Offline Edge ML:", "Quantized TFLite/ONNX models for zero-connectivity price forecasting and voice parsing."),
        ("• Live Agmarknet / e-NAM Integration:", "Real-time automated national APMC mandi price synchronization via public APIs."),
        ("• Smart Cold-Storage IoT Telemetry:", "Wireless temperature, humidity, and ethylene sensors for dynamic shelf-life updates."),
        ("• Satellite Remote Sensing (NDVI):", "Pre-harvest crop health monitoring and yield estimation from multispectral imagery."),
        ("• Bank-Grade UPI Auto-Escrow:", "Automated payment release upon QR-verified delivery scan via NPCI banking APIs.")
    ]
    for lead, desc in future_items:
        p = tf10.add_paragraph()
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = lead + " "
        r1.font.bold = True
        r1.font.size = Pt(14)
        r1.font.name = "Times New Roman"
        r1.font.color.rgb = COLOR_DARK_GREEN
        r2 = p.add_run()
        r2.text = desc
        r2.font.size = Pt(14)
        r2.font.name = "Times New Roman"

    # -------------------------------------------------------------
    # SLIDE 11: Conclusion
    # -------------------------------------------------------------
    s11 = prs.slides[10]
    print("Updating Slide 11...")
    s11.shapes[0].text_frame.text = "Conclusion"
    s11.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s11.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(32)
    s11.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True
    
    tf11 = s11.shapes[1].text_frame
    tf11.clear()
    
    concl_points = [
        "• Unified Post-Harvest Platform: GRAM-SETU AI bridges the critical gap between farmers and agricultural markets by providing an integrated, farmer-friendly decision ecosystem.",
        "• Data-Driven Price Intelligence: Replaces speculative distress sales with verified APMC mandi forecasting (R² = 0.942, RMSE = ₹0.62/kg on 9,761 historical records).",
        "• Central Innovation – Harvest Rescue AI: Prevents post-harvest crop degradation by dynamically comparing immediate selling, cold storage holding, and direct buyer matching.",
        "• Real-World Logistics Cost Sharing: Capacity-constrained village pooling (1,500 kg Tata Ace) slashes individual rural transport expenses by 33.3% to 66.7%.",
        "• Tamper-Evident Contract Security: Introduces cryptographic trust into unorganized farm trade through SHA-256 digital agreements, 120s biometric nonces, and dual OTP authentication.",
        "• Digital Inclusivity: Native Kannada, Hindi, and English voice interaction democratizes advanced AI capabilities for rural cultivators regardless of literacy levels."
    ]
    for pt in concl_points:
        add_bullet(tf11, pt, font_size=14.5, space_after=5)

    add_bullet(tf11, "“GRAM-SETU AI aims to bridge the gap between farmers and agricultural services by connecting intelligent decision support with practical post-harvest solutions – from harvest to market.”",
               is_header=True, font_size=15.5, space_after=2, color=RGBColor(0x1B, 0x5E, 0x20))

    # -------------------------------------------------------------
    # SLIDE 12: References
    # -------------------------------------------------------------
    s12 = prs.slides[11]
    print("Updating Slide 12...")
    s12.shapes[0].text_frame.text = "References"
    s12.shapes[0].text_frame.paragraphs[0].runs[0].font.name = "Bookman Old Style"
    s12.shapes[0].text_frame.paragraphs[0].runs[0].font.size = Pt(32)
    s12.shapes[0].text_frame.paragraphs[0].runs[0].font.bold = True
    
    tf12 = s12.shapes[1].text_frame
    tf12.clear()
    
    add_bullet(tf12, "Technical & Framework References:", is_header=True, font_size=15, space_after=2)
    tech_refs = [
        "[1] FastAPI – High-performance asynchronous Python web framework (fastapi.tiangolo.com)",
        "[2] React Native & Expo – Cross-platform mobile application framework (docs.expo.dev)",
        "[3] SQLite – Self-contained, serverless, ACID-compliant relational database engine (sqlite.org)",
        "[4] Scikit-Learn & Statsmodels – Time-series forecasting & statistical modeling libraries",
        "[5] Open-Meteo API – Open-source weather forecast and historical climate data (open-meteo.com)",
        "[6] OpenAI Whisper – Robust multilingual speech recognition framework (github.com/openai/whisper)",
        "[7] Firebase – Secure authentication and real-time cloud data infrastructure (firebase.google.com)"
    ]
    for r_item in tech_refs:
        add_bullet(tf12, r_item, font_size=11.5, space_after=1.5)

    add_bullet(tf12, "Academic & Research Paper References:", is_header=True, font_size=15, space_after=2, color=COLOR_DARK_GREEN)
    paper_refs = [
        "[8] A. Sharma, R. Kumar, and S. Singh, 'AI-driven agricultural price forecasting and market trend analysis using exponential smoothing,' IEEE Trans. Agri-Food Syst., 2023.",
        "[9] K. Patel and M. Desai, 'Optimization of rural freight transport and shared logistics pooling for smallholder farmers,' Comput. Electron. Agric., vol. 198, 2022.",
        "[10] S. Chakraborty et al., 'Implementing E-Commerce mobile and web application for agricultural products: e-Farmers\' Hut,' Proc. 6th Int. Conf. Trends Electron. Inform. (ICOEI), IEEE, 2022.",
        "[11] R. Verma and P. Gupta, 'Post-harvest loss mitigation and cold-chain economics in Indian horticulture,' Int. J. Agric. Res., vol. 15, no. 4, 2023."
    ]
    for r_item in paper_refs:
        add_bullet(tf12, r_item, font_size=11.5, space_after=1.5)

    prs.save(output_path)
    print(f"Presentation successfully updated and saved to: {output_path}")

if __name__ == '__main__':
    update_presentation()
