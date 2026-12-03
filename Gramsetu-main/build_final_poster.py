import os
import pptx
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_THEME_COLOR

def fill_poster():
    template_path = "Project Expo Poster_Template.pptx"
    output_pptx = "GRAM_SETU_AI_PROJECT_EXPO_2026_FINAL.pptx"

    prs = pptx.Presentation(template_path)
    slide = prs.slides[0]

    # Verify slide dimensions
    assert abs(prs.slide_width.inches - 36.0) < 0.1, "Width must be 36 inches"
    assert abs(prs.slide_height.inches - 48.0) < 0.1, "Height must be 48 inches"

    shape_title = next(s for s in slide.shapes if s.shape_id == 8)
    table_shape = next(s for s in slide.shapes if s.has_table)
    table = table_shape.table

    # =========================================================================
    # 1. TITLE & NAMES (Shape 8: Rectangle: Rounded Corners 7)
    # =========================================================================
    tf_title = shape_title.text_frame
    tf_title.word_wrap = True
    tf_title.margin_left = Inches(0.2)
    tf_title.margin_right = Inches(0.2)
    tf_title.margin_top = Inches(0.08)
    tf_title.margin_bottom = Inches(0.08)

    p_title = tf_title.paragraphs[0]
    p_title.text = "GRAM-SETU AI"
    p_title.alignment = PP_ALIGN.CENTER
    p_title.font.name = "Times New Roman"
    p_title.font.size = Pt(44)
    p_title.font.bold = True
    p_title.font.color.rgb = RGBColor(0, 0, 0)
    p_title.space_after = Pt(2)

    if len(tf_title.paragraphs) > 1:
        p_sub = tf_title.paragraphs[1]
    else:
        p_sub = tf_title.add_paragraph()
    p_sub.text = "An Integrated AI-Powered Agricultural Intelligence and Farmer Support Platform"
    p_sub.alignment = PP_ALIGN.CENTER
    p_sub.font.name = "Arial"
    p_sub.font.size = Pt(20)
    p_sub.font.bold = True
    p_sub.font.color.rgb = RGBColor(16, 120, 60)
    p_sub.space_after = Pt(2)

    if len(tf_title.paragraphs) > 2:
        p_team = tf_title.paragraphs[2]
    else:
        p_team = tf_title.add_paragraph()
    p_team.text = "Team Members: Samanvita Dharwadkar (2AV23CI021)   |   Sayma Saikaldar (2AV23CI022)   |   Sumit Raikar (2AV23CI027)"
    p_team.alignment = PP_ALIGN.CENTER
    p_team.font.name = "Arial"
    p_team.font.size = Pt(17)
    p_team.font.bold = True
    p_team.font.color.rgb = RGBColor(30, 41, 59)
    p_team.space_after = Pt(1)

    if len(tf_title.paragraphs) > 3:
        p_guide = tf_title.paragraphs[3]
    else:
        p_guide = tf_title.add_paragraph()
    p_guide.text = "Under the Guidance of: Prof. Preeti Sawant   |   Dept. of CSE (Artificial Intelligence and Machine Learning)   |   AGMRCET, Varur"
    p_guide.alignment = PP_ALIGN.CENTER
    p_guide.font.name = "Arial"
    p_guide.font.size = Pt(16)
    p_guide.font.bold = False
    p_guide.font.color.rgb = RGBColor(71, 85, 105)

    # =========================================================================
    # 2. ABSTRACT (Cell 0, 0)
    # =========================================================================
    cell_abs = table.cell(0, 0)
    tf_abs = cell_abs.text_frame
    tf_abs.word_wrap = True
    tf_abs.margin_left = Inches(0.25)
    tf_abs.margin_right = Inches(0.25)
    tf_abs.margin_top = Inches(0.15)
    tf_abs.margin_bottom = Inches(0.15)

    p0_abs = tf_abs.paragraphs[0]
    p0_abs.text = "ABSTRACT :"
    p0_abs.font.name = "Times New Roman"
    p0_abs.font.size = Pt(40)
    p0_abs.font.bold = True
    p0_abs.font.color.rgb = RGBColor(0, 0, 0)
    p0_abs.alignment = PP_ALIGN.JUSTIFY
    p0_abs.space_after = Pt(8)

    abstract_text = (
        "GRAM-SETU AI is an integrated agricultural intelligence platform designed to support farmers "
        "through AI-powered information, market intelligence, government scheme assistance, and agricultural logistics. "
        "The platform combines multilingual voice assistance, market price intelligence, harvest management, "
        "storage and transportation connectivity, digital crop-sale agreements, and agricultural marketplace services. "
        "It aims to make agricultural information more accessible, simplify farmer decision-making, and improve "
        "coordination between farmers, buyers, storage facilities, and transport providers across rural Karnataka."
    )

    if len(tf_abs.paragraphs) > 1:
        p1_abs = tf_abs.paragraphs[1]
    else:
        p1_abs = tf_abs.add_paragraph()
    p1_abs.text = abstract_text
    p1_abs.font.name = "Times New Roman"
    p1_abs.font.size = Pt(21)
    p1_abs.font.bold = False
    p1_abs.font.color.rgb = RGBColor(30, 41, 59)
    p1_abs.alignment = PP_ALIGN.JUSTIFY
    p1_abs.space_after = Pt(4)

    for p_extra in tf_abs.paragraphs[2:]:
        p_extra.text = ""

    # =========================================================================
    # 3. INTRODUCTION (Cell 1, 0)
    # =========================================================================
    cell_intro = table.cell(1, 0)
    tf_intro = cell_intro.text_frame
    tf_intro.word_wrap = True
    tf_intro.margin_left = Inches(0.25)
    tf_intro.margin_right = Inches(0.25)
    tf_intro.margin_top = Inches(0.15)
    tf_intro.margin_bottom = Inches(0.15)

    p0_intro = tf_intro.paragraphs[0]
    p0_intro.text = "INTRODUCTION:"
    p0_intro.font.name = "Times New Roman"
    p0_intro.font.size = Pt(40)
    p0_intro.font.bold = True
    p0_intro.font.color.rgb = RGBColor(0, 0, 0)
    p0_intro.alignment = PP_ALIGN.JUSTIFY
    p0_intro.space_after = Pt(6)

    intro_lines = [
        ("Problem: ", "Smallholder farmers face critical challenges in accessing timely agricultural information, understanding complex government schemes, comparing APMC market prices, managing harvested produce, finding certified storage facilities, arranging farm transportation, and securing transparent crop-sale agreements against verbal default."),
        ("Proposed Solution: ", "GRAM-SETU AI brings these essential services together into one integrated, multilingual, and voice-first farmer-friendly platform. Major operational modules include:"),
        ("• Swar Setu: ", "Voice-based multilingual agricultural assistance for crop diagnostics and farming advice."),
        ("• Sarkar Setu: ", "Government scheme information, 4-tier eligibility guidance, and guided document upload."),
        ("• Bhavishya Setu: ", "Agricultural market price intelligence and 15-day price trend forecasting."),
        ("• Harvest Rescue AI: ", "Computer vision crop quality grading and emergency distress-sale relief."),
        ("• Storage Connect: ", "Real-time warehouse and cold storage discovery, capacity reservation, and bag tracking."),
        ("• Transport Connect: ", "Agricultural vehicle booking and farm logistics with per-kilometer pricing."),
        ("• Green Mandi: ", "Direct farmer-to-buyer marketplace with zero middleman deductions."),
        ("• Satya Ledger: ", "Digital agreements and cryptographic SHA-256 document integrity verification.")
    ]

    p_idx = 1
    for bold_prefix, body_str in intro_lines:
        if p_idx < len(tf_intro.paragraphs):
            p = tf_intro.paragraphs[p_idx]
        else:
            p = tf_intro.add_paragraph()
        p.text = ""
        r_bold = p.add_run()
        r_bold.text = bold_prefix
        r_bold.font.name = "Times New Roman"
        r_bold.font.size = Pt(17.5)
        r_bold.font.bold = True
        r_bold.font.color.rgb = RGBColor(15, 23, 42)

        r_body = p.add_run()
        r_body.text = body_str
        r_body.font.name = "Times New Roman"
        r_body.font.size = Pt(17.5)
        r_body.font.bold = False
        r_body.font.color.rgb = RGBColor(51, 65, 85)

        p.alignment = PP_ALIGN.JUSTIFY
        p.space_after = Pt(3)
        p_idx += 1

    for p_extra in tf_intro.paragraphs[p_idx:]:
        p_extra.text = ""

    # =========================================================================
    # 4. BLOCK DIAGRAM / CIRCUIT DIAGRAM (Cell 2, 0 & Rectangle 28)
    # =========================================================================
    cell_diag = table.cell(2, 0)
    tf_diag = cell_diag.text_frame
    tf_diag.word_wrap = True
    tf_diag.margin_left = Inches(0.25)
    tf_diag.margin_right = Inches(0.25)
    tf_diag.margin_top = Inches(0.15)
    tf_diag.margin_bottom = Inches(0.15)

    p0_diag = tf_diag.paragraphs[0]
    p0_diag.text = "BLOCK DIAGRAM / CIRCUIT DIAGRAM:"
    p0_diag.font.name = "Times New Roman"
    p0_diag.font.size = Pt(36)
    p0_diag.font.bold = True
    p0_diag.font.color.rgb = RGBColor(0, 0, 0)
    p0_diag.alignment = PP_ALIGN.LEFT
    p0_diag.space_after = Pt(2)

    for p_extra in tf_diag.paragraphs[1:]:
        p_extra.text = ""

    diag_img_path = "architecture_diagram.png"
    if os.path.exists(diag_img_path):
        # Remove any previous diagram picture if present to avoid duplication
        for s in list(slide.shapes):
            if s.shape_type == pptx.enum.shapes.MSO_SHAPE_TYPE.PICTURE and s.shape_id != 3:
                # remove
                sp = s._element
                sp.getparent().remove(sp)

        diag_left = Inches(1.10)
        diag_top = Inches(32.40)
        diag_width = Inches(17.30)
        diag_height = Inches(14.00)
        slide.shapes.add_picture(diag_img_path, diag_left, diag_top, width=diag_width, height=diag_height)
        print("Inserted architecture diagram picture into Block Diagram section.")

    # =========================================================================
    # 5. RESULTS (Cell 0, 1)
    # =========================================================================
    cell_res = table.cell(0, 1)
    tf_res = cell_res.text_frame
    tf_res.word_wrap = True
    tf_res.margin_left = Inches(0.25)
    tf_res.margin_right = Inches(0.25)
    tf_res.margin_top = Inches(0.15)
    tf_res.margin_bottom = Inches(0.15)

    p0_res = tf_res.paragraphs[0]
    p0_res.text = "RESULTS:"
    p0_res.font.name = "Times New Roman"
    p0_res.font.size = Pt(36)
    p0_res.font.bold = True
    p0_res.font.color.rgb = RGBColor(0, 0, 0)
    p0_res.alignment = PP_ALIGN.LEFT
    p0_res.space_after = Pt(6)

    results_items = [
        ("• Integrated Farmer Support Application: ", "Implemented unified React Native mobile platform featuring 8 connected agricultural modules with high-contrast visual accessibility."),
        ("• Multilingual Voice-Assistance Interface: ", "Operational voice interface in Kannada (kn-IN), Hindi (hi-IN), and English (en-IN) with resilient dual-mode fallback."),
        ("• Government Scheme Information & Guidance: ", "20 verified central and Karnataka schemes integrated with 4-tier eligibility classification and dynamic spoken recommendations."),
        ("• Guided Document Upload Assistant: ", "Voice-assisted camera capture for RTC (Pahani) and Aadhaar, enforced with format checks (< 10MB, JPG/PNG/PDF) and status tracking."),
        ("• Agricultural Price Intelligence & Forecasting: ", "Connected dated AGMARKNET APMC market price feeds with 15-day price trend projection models for tomato and horticulture crops."),
        ("• Harvest Management & Decision Support: ", "Computer vision quality grading workflow providing immediate defect evaluation and emergency buyer connectivity."),
        ("• Storage Facility Booking Workflows: ", "Real-time warehouse and cold storage discovery, available capacity reservation (in bags), inventory monitoring, and digital receipts."),
        ("• Transportation & Farm Logistics: ", "Farm-to-mandi vehicle booking (tractors, mini trucks, lorries) with transparent distance-based pricing and OTP delivery handoffs."),
        ("• Direct Farmer-to-Buyer Marketplace: ", "Live bidding and direct sales execution with verified buyers, eliminating intermediary commissions (0% broker cut)."),
        ("• Digital Crop-Sale Agreement Functionality: ", "Mutual voice agreements sealed with SHA-256 cryptographic hashes, dual consent, and platform-generated verification marks."),
        ("• Quality Assurance & Test Verification: ", "Validated with 0 TypeScript compilation errors and 100% pass rate across end-to-end integration test suites.")
    ]

    p_idx = 1
    for bold_prefix, body_str in results_items:
        if p_idx < len(tf_res.paragraphs):
            p = tf_res.paragraphs[p_idx]
        else:
            p = tf_res.add_paragraph()
        p.text = ""
        r_bold = p.add_run()
        r_bold.text = bold_prefix
        r_bold.font.name = "Times New Roman"
        r_bold.font.size = Pt(17)
        r_bold.font.bold = True
        r_bold.font.color.rgb = RGBColor(15, 23, 42)

        r_body = p.add_run()
        r_body.text = body_str
        r_body.font.name = "Times New Roman"
        r_body.font.size = Pt(17)
        r_body.font.bold = False
        r_body.font.color.rgb = RGBColor(51, 65, 85)

        p.alignment = PP_ALIGN.JUSTIFY
        p.space_after = Pt(4)
        p_idx += 1

    for p_extra in tf_res.paragraphs[p_idx:]:
        p_extra.text = ""

    # =========================================================================
    # 6. CONCLUSION (Cell 2, 1)
    # =========================================================================
    cell_concl = table.cell(2, 1)
    tf_concl = cell_concl.text_frame
    tf_concl.word_wrap = True
    tf_concl.margin_left = Inches(0.25)
    tf_concl.margin_right = Inches(0.25)
    tf_concl.margin_top = Inches(0.15)
    tf_concl.margin_bottom = Inches(0.15)

    p0_concl = tf_concl.paragraphs[0]
    p0_concl.text = "CONCLUSION:"
    p0_concl.font.name = "Times New Roman"
    p0_concl.font.size = Pt(40)
    p0_concl.font.bold = True
    p0_concl.font.color.rgb = RGBColor(0, 0, 0)
    p0_concl.alignment = PP_ALIGN.JUSTIFY
    p0_concl.space_after = Pt(6)

    concl_p1 = (
        "GRAM-SETU AI successfully brings essential agricultural intelligence and farmer-support services into "
        "one accessible digital platform. By integrating voice assistance, scheme guidance, market intelligence, "
        "harvest management, storage, transportation, marketplace services, and digital agreements, the platform aims to "
        "help farmers make better-informed decisions and improve agricultural coordination."
    )
    concl_p2 = (
        "The project focuses on making digital agricultural services more accessible, understandable, and useful to "
        "smallholder farmers across rural Karnataka. By removing linguistic and literacy barriers and providing transparent "
        "market linkages, GRAM-SETU AI demonstrates a practical, scalable, and farmer-centric engineering solution."
    )

    if len(tf_concl.paragraphs) > 1:
        p1_c = tf_concl.paragraphs[1]
    else:
        p1_c = tf_concl.add_paragraph()
    p1_c.text = concl_p1
    p1_c.font.name = "Times New Roman"
    p1_c.font.size = Pt(20)
    p1_c.font.bold = False
    p1_c.font.color.rgb = RGBColor(30, 41, 59)
    p1_c.alignment = PP_ALIGN.JUSTIFY
    p1_c.space_after = Pt(6)

    if len(tf_concl.paragraphs) > 2:
        p2_c = tf_concl.paragraphs[2]
    else:
        p2_c = tf_concl.add_paragraph()
    p2_c.text = concl_p2
    p2_c.font.name = "Times New Roman"
    p2_c.font.size = Pt(20)
    p2_c.font.bold = False
    p2_c.font.color.rgb = RGBColor(30, 41, 59)
    p2_c.alignment = PP_ALIGN.JUSTIFY
    p2_c.space_after = Pt(4)

    for p_extra in tf_concl.paragraphs[3:]:
        p_extra.text = ""

    # =========================================================================
    # 7. REFERENCES & PROJECT EXPO - 2026 (Cell 3, 1)
    # =========================================================================
    cell_ref = table.cell(3, 1)
    tf_ref = cell_ref.text_frame
    tf_ref.word_wrap = True
    tf_ref.margin_left = Inches(0.25)
    tf_ref.margin_right = Inches(0.25)
    tf_ref.margin_top = Inches(0.15)
    tf_ref.margin_bottom = Inches(0.15)

    # Keep Heading at P0
    p0_ref = tf_ref.paragraphs[0]
    p0_ref.text = "REFERENCES:"
    p0_ref.font.name = "Times New Roman"
    p0_ref.font.size = Pt(40)
    p0_ref.font.bold = True
    p0_ref.font.color.rgb = RGBColor(0, 0, 0)
    p0_ref.alignment = PP_ALIGN.JUSTIFY
    p0_ref.space_after = Pt(4)

    references_list = [
        "[1] Ministry of Agriculture & Farmers Welfare, GoI: https://agricoop.gov.in",
        "[2] National Agriculture Market (e-NAM) Official Portal: https://enam.gov.in",
        "[3] PM-KISAN Portal & Raitha Mitra GoK: https://pmkisan.gov.in",
        "[4] AGMARKNET & IMD Agromet Advisory: https://agmarknet.gov.in",
        "[5] FastAPI Web Framework Documentation: https://fastapi.tiangolo.com",
        "[6] React Native & Expo Mobile Documentation: https://reactnative.dev"
    ]

    # Assign P1 through P6 for the references (clean, left-aligned, no weird justification gaps)
    for idx, ref_text in enumerate(references_list):
        p_num = idx + 1
        if p_num < len(tf_ref.paragraphs):
            p = tf_ref.paragraphs[p_num]
        else:
            p = tf_ref.add_paragraph()
        p.text = ref_text
        p.font.name = "Times New Roman"
        p.font.size = Pt(13)
        p.font.bold = False
        p.font.color.rgb = RGBColor(51, 65, 85)
        p.alignment = PP_ALIGN.LEFT
        p.space_after = Pt(1)

    # Paragraph for PROJECT EXPO - 2026
    # In the template, P7 was PROJECT EXPO - 2026
    p_expo_idx = len(references_list) + 1  # index 7
    if p_expo_idx < len(tf_ref.paragraphs):
        p_expo = tf_ref.paragraphs[p_expo_idx]
    else:
        p_expo = tf_ref.add_paragraph()

    p_expo.text = "PROJECT EXPO - 2026"
    p_expo.font.name = "Algerian"
    p_expo.font.size = Pt(72)
    p_expo.font.bold = False
    p_expo.font.color.theme_color = MSO_THEME_COLOR.ACCENT_5
    p_expo.alignment = PP_ALIGN.CENTER
    p_expo.space_before = Pt(48)
    p_expo.space_after = Pt(0)

    # Clear any extra paragraphs after p_expo
    for p_extra in tf_ref.paragraphs[p_expo_idx + 1:]:
        p_extra.text = ""

    prs.save(output_pptx)
    print(f"Filled poster saved successfully to: {output_pptx}")

if __name__ == "__main__":
    fill_poster()
