import os
from PIL import Image, ImageDraw, ImageFont

def generate_architecture_diagram(output_path="architecture_diagram.png"):
    # Target 300 DPI for ~17 inches x 13.8 inches
    W, H = 3400, 2750
    img = Image.new("RGBA", (W, H), (255, 255, 255, 255))
    draw = ImageDraw.Draw(img)

    # Load Windows fonts
    font_path_bold = r"C:\Windows\Fonts\segoeuib.ttf"
    font_path_reg = r"C:\Windows\Fonts\segoeui.ttf"
    font_path_times_b = r"C:\Windows\Fonts\timesbd.ttf"

    font_title = ImageFont.truetype(font_path_bold, 56)
    font_sub = ImageFont.truetype(font_path_reg, 36)
    font_box_title = ImageFont.truetype(font_path_bold, 44)
    font_box_desc = ImageFont.truetype(font_path_reg, 32)
    font_mod_title = ImageFont.truetype(font_path_bold, 36)
    font_mod_desc = ImageFont.truetype(font_path_reg, 26)
    font_badge = ImageFont.truetype(font_path_bold, 28)

    def draw_arrow(x, y1, y2, label=""):
        draw.line([(x, y1), (x, y2)], fill="#64748B", width=6)
        # Arrowhead
        arrow_size = 18
        draw.polygon([(x, y2), (x - arrow_size, y2 - arrow_size), (x + arrow_size, y2 - arrow_size)], fill="#475569")
        if label:
            draw.text((x + 20, (y1 + y2) // 2 - 20), label, fill="#64748B", font=font_badge)

    # 1. Top Box: FARMER / USER
    b1_x1, b1_y1, b1_x2, b1_y2 = 400, 40, 3000, 260
    draw.rounded_rectangle([b1_x1, b1_y1, b1_x2, b1_y2], radius=24, fill="#F0FDF4", outline="#16A34A", width=5)
    draw.text((W//2, b1_y1 + 45), "FARMER / RURAL USER (PRIMARY BENEFICIARY)", fill="#14532D", font=font_box_title, anchor="mm")
    draw.text((W//2, b1_y1 + 125), "Voice & Dialect Interaction (Kannada, Hindi, English)  |  Visual Camera Capture  |  Accessible Touch UI", fill="#166534", font=font_box_desc, anchor="mm")

    draw_arrow(W//2, b1_y2, b1_y2 + 80, "HTTPS / Mobile Events")

    # 2. Box 2: REACT NATIVE MOBILE APPLICATION
    b2_x1, b2_y1, b2_x2, b2_y2 = 300, b1_y2 + 80, 3100, b1_y2 + 350
    draw.rounded_rectangle([b2_x1, b2_y1, b2_x2, b2_y2], radius=24, fill="#EFF6FF", outline="#2563EB", width=5)
    draw.text((W//2, b2_y1 + 48), "REACT NATIVE MOBILE APPLICATION (EXPO CLIENT)", fill="#1E3A8A", font=font_box_title, anchor="mm")
    draw.text((W//2, b2_y1 + 130), "Expo-Speech (Multilingual Voice Guidance)  ·  Expo-AV (Audio Recording & Playback)  ·  AsyncStorage (Offline State)", fill="#1E40AF", font=font_box_desc, anchor="mm")

    draw_arrow(W//2, b2_y2, b2_y2 + 80, "Async REST API / JSON")

    # 3. Box 3: FASTAPI BACKEND / API SERVICES
    b3_x1, b3_y1, b3_x2, b3_y2 = 300, b2_y2 + 80, 3100, b2_y2 + 350
    draw.rounded_rectangle([b3_x1, b3_y1, b3_x2, b3_y2], radius=24, fill="#FAF5FF", outline="#7C3AED", width=5)
    draw.text((W//2, b3_y1 + 48), "FASTAPI BACKEND / ASYNCHRONOUS API SERVICES", fill="#581C87", font=font_box_title, anchor="mm")
    draw.text((W//2, b3_y1 + 130), "Python 3.12+ ASGI Framework  ·  Pydantic Validation  ·  SHA-256 Hashing  ·  ReportLab PDF Agreement Engine", fill="#6B21A8", font=font_box_desc, anchor="mm")

    draw_arrow(W//2, b3_y2, b3_y2 + 80, "Modular Execution Engine")

    # 4. Box 4: AI & APPLICATION MODULES (Grid of 8 modules)
    b4_x1, b4_y1, b4_x2, b4_y2 = 100, b3_y2 + 80, 3300, b3_y2 + 860
    draw.rounded_rectangle([b4_x1, b4_y1, b4_x2, b4_y2], radius=28, fill="#F8FAFC", outline="#475569", width=5)
    draw.text((W//2, b4_y1 + 42), "INTEGRATED AI & APPLICATION MODULES (8 CORE SERVICES)", fill="#0F172A", font=font_box_title, anchor="mm")

    modules = [
        {"name": "Swar Setu", "role": "Multilingual Voice AI", "sub": "Conversational agronomy advice", "color": "#4F46E5", "bg": "#EEF2FF"},
        {"name": "Sarkar Setu", "role": "Govt Scheme Assistant", "sub": "4-Tier eligibility & doc upload", "color": "#1D4ED8", "bg": "#EFF6FF"},
        {"name": "Bhavishya Setu", "role": "Market Intelligence", "sub": "15-day APMC price forecasting", "color": "#B45309", "bg": "#FEF9C3"},
        {"name": "Harvest Rescue AI", "role": "Quality & Fast Sale", "sub": "CV defect grading & buyers", "color": "#059669", "bg": "#ECFDF5"},
        {"name": "Storage Connect", "role": "Warehouse Booking", "sub": "Cold storage capacity & bags", "color": "#0284C7", "bg": "#E0F2FE"},
        {"name": "Transport Connect", "role": "Farm Logistics Transit", "sub": "Per-km vehicle booking & OTP", "color": "#16A34A", "bg": "#DCFCE7"},
        {"name": "Green Mandi", "role": "Direct Marketplace", "sub": "0% middleman direct trade", "color": "#15803D", "bg": "#BBF7D0"},
        {"name": "Satya Ledger", "role": "Verifiable Agreements", "sub": "SHA-256 seal & audio proof", "color": "#DB2777", "bg": "#FCE7F3"},
    ]

    grid_y_start = b4_y1 + 80
    mod_w = 750
    mod_h = 280
    gap_x = 45
    gap_y = 35
    margin_left = b4_x1 + 45

    for idx, m in enumerate(modules):
        col = idx % 4
        row = idx // 4
        mx1 = margin_left + col * (mod_w + gap_x)
        my1 = grid_y_start + row * (mod_h + gap_y)
        mx2 = mx1 + mod_w
        my2 = my1 + mod_h

        draw.rounded_rectangle([mx1, my1, mx2, my2], radius=18, fill=m["bg"], outline=m["color"], width=4)
        draw.text((mx1 + mod_w//2, my1 + 55), m["name"], fill=m["color"], font=font_mod_title, anchor="mm")
        draw.text((mx1 + mod_w//2, my1 + 130), m["role"], fill="#1E293B", font=font_badge, anchor="mm")
        draw.text((mx1 + mod_w//2, my1 + 200), m["sub"], fill="#475569", font=font_mod_desc, anchor="mm")

    draw_arrow(W//2, b4_y2, b4_y2 + 80, "Data Persistence & Cloud")

    # 5. Box 5: DATABASE & SUPPORTING SERVICES
    b5_x1, b5_y1, b5_x2, b5_y2 = 300, b4_y2 + 80, 3100, b4_y2 + 370
    draw.rounded_rectangle([b5_x1, b5_y1, b5_x2, b5_y2], radius=24, fill="#F0FDFA", outline="#0D9488", width=5)
    draw.text((W//2, b5_y1 + 48), "DATABASE AND SUPPORTING EXTERNAL SERVICES", fill="#115E59", font=font_box_title, anchor="mm")

    # Sub-boxes inside DB
    sb1_x1, sb1_y1, sb1_x2, sb1_y2 = b5_x1 + 40, b5_y1 + 95, W//2 - 25, b5_y2 - 35
    draw.rounded_rectangle([sb1_x1, sb1_y1, sb1_x2, sb1_y2], radius=16, fill="#FFFFFF", outline="#14B8A6", width=3)
    draw.text(((sb1_x1 + sb1_x2)//2, sb1_y1 + 40), "SQLite Local Embedded Database", fill="#0F766E", font=font_badge, anchor="mm")
    draw.text(((sb1_x1 + sb1_x2)//2, sb1_y1 + 105), "Contracts · Profiles · Scheme Schemas · Storage Records", fill="#334155", font=font_mod_desc, anchor="mm")

    sb2_x1, sb2_y1, sb2_x2, sb2_y2 = W//2 + 25, b5_y1 + 95, b5_x2 - 40, b5_y2 - 35
    draw.rounded_rectangle([sb2_x1, sb2_y1, sb2_x2, sb2_y2], radius=16, fill="#FFFFFF", outline="#14B8A6", width=3)
    draw.text(((sb2_x1 + sb2_x2)//2, sb2_y1 + 40), "Firebase & External Agricultural Feeds", fill="#0F766E", font=font_badge, anchor="mm")
    draw.text(((sb2_x1 + sb2_x2)//2, sb2_y1 + 105), "Auth · Cloud Messaging · AGMARKNET Mandi · Open-Meteo", fill="#334155", font=font_mod_desc, anchor="mm")

    draw_arrow(W//2, b5_y2, b5_y2 + 75, "Empowered Outcomes")

    # 6. Box 6: RESULTS AND FARMER SERVICES
    b6_x1, b6_y1, b6_x2, b6_y2 = 400, b5_y2 + 75, 3000, b5_y2 + 275
    draw.rounded_rectangle([b6_x1, b6_y1, b6_x2, b6_y2], radius=24, fill="#ECFDF5", outline="#059669", width=5)
    draw.text((W//2, b6_y1 + 45), "RESULTS AND DIRECT FARMER IMPACT", fill="#065F46", font=font_box_title, anchor="mm")
    draw.text((W//2, b6_y1 + 125), "Fair Mandi Pricing  |  Government Subsidies  |  Cold Storage Access  |  Farm Logistics  |  Zero Fraud Contracts", fill="#047857", font=font_box_desc, anchor="mm")

    img.save(output_path, dpi=(300, 300))
    print(f"Architecture diagram generated successfully at: {output_path}")

if __name__ == "__main__":
    generate_architecture_diagram()
