import os
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def get_chapter_info(sec):
    if sec < 25:
        return (
            "[01/08] HOME DASHBOARD & LOCALIZED WEATHER",
            "Zero-friction vernacular interface (Kannada, Hindi, English) with real-time APMC weather.",
            "Accessibility: Instant audio read-out on all cards removes rural literacy barriers."
        )
    elif sec < 65:
        return (
            "[02/08] AUDIO-VISUAL WALKTHROUGH GUIDE",
            "Interactive multimodal onboarding explaining core farming modules with audio narration.",
            "User Onboarding: Step-by-step guidance designed specifically for first-time digital users."
        )
    elif sec < 105:
        return (
            "[03/08] SWAR SETU - MULTILINGUAL VOICE AI",
            "Farmers speak naturally in Kannada or Hindi; speech NLP identifies intent and routes actions.",
            "AI Pipeline: Speech-to-Intent classification maps queries directly without typing."
        )
    elif sec < 180:
        return (
            "[04/08] SARKAR SETU - SMART SUBSIDY WIZARD",
            "6-step farmer questionnaire matching PM-Kisan & Raitha Siri schemes with audio explanations.",
            "Rule Engine: Custom algorithmic filtering with automated pre-requisite document checklists."
        )
    elif sec < 235:
        return (
            "[05/08] END-TO-END FARM SERVICES ECOSYSTEM",
            "Comprehensive 8-module suite connecting subsidies, logistics, storage, and fair trade.",
            "Ecosystem: Integrates pre-harvest advice with post-harvest cold chain logistics."
        )
    elif sec < 280:
        return (
            "[06/08] STORAGE CONNECT - COLD CHAIN & WAREHOUSES",
            "Real-time discovery of accredited cold storages in Karnataka showing live capacity & rent.",
            "Distress Prevention: Direct space booking saves up to 30% perishable crop loss."
        )
    elif sec < 305:
        return (
            "[07/08] TRANSPORT CONNECT - FREIGHT LOGISTICS",
            "Verified freight vehicles (Tata Ace, Reefer cold vans) with per-km rates & pooling.",
            "Logistics: Village pooling algorithm allows smallholder farmers to split transit costs."
        )
    else:
        return (
            "[08/08] MANDI PRICES & VERIFIED KISAN CARD",
            "Live APMC wholesale price feeds & tamper-proof Section 65B compliant digital Kisan ID.",
            "Trust & Compliance: SHA-256 signed QR codes provide legally binding fraud prevention."
        )

def make_intro_frame(width=1280, height=720, progress=0.0):
    img = Image.new('RGB', (width, height), color=(11, 19, 43))
    draw = ImageDraw.Draw(img)
    
    font_large = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 52)
    font_med = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 26)
    font_sub = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 20)
    font_bold = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 30)

    # Accent decorative boxes
    draw.rectangle([80, 80, width - 80, height - 80], outline=(34, 197, 94), width=2)
    draw.rectangle([90, 90, width - 90, height - 90], outline=(30, 58, 138), width=1)

    draw.text((140, 160), "GRAMSETU AI", font=font_large, fill=(74, 222, 128))
    draw.text((140, 235), "Karnataka's AI-Powered Bridge for Smallholder Farmers", font=font_bold, fill=(248, 250, 252))
    
    draw.text((140, 310), "Official Mentor Walkthrough & Feature Tutorial", font=font_med, fill=(250, 204, 21))
    
    features = [
        "- Multilingual Voice AI (Kannada, Hindi, English) with NLP Intent Mapping",
        "- Sarkar Setu: 6-Step Subsidy & Scheme Eligibility Wizard",
        "- Storage Connect & Transport Connect: Cold Chain & Farm Logistics",
        "- Satya Ledger & Kisan Card: IT Act 2000 Sec 65B Tamper-Proof Contracts"
    ]
    y = 380
    for feat in features:
        draw.text((140, y), feat, font=font_sub, fill=(203, 213, 225))
        y += 40

    draw.text((140, 580), "Tumkur Hackathon 2026 | Product Demonstration", font=font_sub, fill=(148, 163, 184))
    
    # Progress bar
    draw.rectangle([80, height - 86, 80 + int((width - 160) * progress), height - 80], fill=(34, 197, 94))
    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)

def make_outro_frame(width=1280, height=720, progress=0.0):
    img = Image.new('RGB', (width, height), color=(11, 19, 43))
    draw = ImageDraw.Draw(img)
    
    font_large = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 48)
    font_med = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 24)
    font_sub = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 20)
    font_bold = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 28)

    draw.rectangle([80, 80, width - 80, height - 80], outline=(34, 197, 94), width=2)
    draw.text((140, 150), "GRAMSETU AI - IMPACT SUMMARY", font=font_large, fill=(74, 222, 128))
    
    draw.text((140, 225), "Transforming Rural Agriculture through Practical AI", font=font_bold, fill=(248, 250, 252))
    
    points = [
        "- 100% Vernacular Accessibility: Voice-first interface for non-literate farmers",
        "- Zero-Friction Subsidies: Matched in under 60 seconds with required checklists",
        "- 30% Post-Harvest Loss Reduction: Direct cold storage & transport pooling",
        "- Complete Legal Protection: Indian IT Act 2000 Sec 65B SHA-256 tamper-proof bonds",
        "- Technology Stack: React Native Expo | FastAPI Python | SHA-256 Cryptography"
    ]
    y = 295
    for p in points:
        draw.text((140, y), p, font=font_sub, fill=(203, 213, 225))
        y += 38

    draw.text((140, 560), "Thank you for your evaluation & mentorship!", font=font_med, fill=(250, 204, 21))
    draw.text((140, 600), "Project Repository: GramSetu AI | localhost:8081", font=font_sub, fill=(148, 163, 184))
    
    draw.rectangle([80, height - 86, 80 + int((width - 160) * progress), height - 80], fill=(34, 197, 94))
    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)

def process_video():
    input_path = r'C:\Users\sumit\OneDrive\Pictures\Videos\Screen Recordings\Screen Recording 2026-11-26 013330.mp4'
    output_path = r'd:\TUMKUR HACKATHON\Gramsetu-main\GramSetu_AI_Tutorial_Video.mp4'
    
    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        print(f"Error opening {input_path}")
        return
        
    src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total_src_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    duration_sec = total_src_frames / src_fps
    
    out_width = 1280
    out_height = 720
    out_fps = 25.0
    step = 2  # Sample every 2nd frame for crisp 2x playback (duration ~ 2.8 minutes)
    
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    out = cv2.VideoWriter(output_path, fourcc, out_fps, (out_width, out_height))
    
    font_hud_title = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 16)
    font_hud_sec = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 14)
    font_hud_takeaway = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 13)
    font_top = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 15)

    print(f"Generating tutorial video: {duration_sec:.1f}s source -> {output_path}")

    # 1. Render Intro Slate (3.5 seconds = ~85 frames)
    intro_frames = int(out_fps * 3.5)
    for i in range(intro_frames):
        p = i / intro_frames
        f = make_intro_frame(out_width, out_height, p)
        out.write(f)

    # 2. Process Video Frames
    frame_idx = 0
    written_frames = 0
    
    while True:
        ret, frame = cap.read()
        if not ret:
            break
            
        if frame_idx % step == 0:
            current_sec = frame_idx / src_fps
            ch_title, ch_desc, ch_takeaway = get_chapter_info(current_sec)
            
            # Resize source frame to fit stage
            resized = cv2.resize(frame, (out_width, out_height))
            
            # Convert to PIL for anti-aliased HUD overlay
            img_pil = Image.fromarray(cv2.cvtColor(resized, cv2.COLOR_BGR2RGB))
            draw = ImageDraw.Draw(img_pil, 'RGBA')
            
            # Top persistent HUD banner
            draw.rectangle([0, 0, out_width, 42], fill=(15, 23, 42, 220))
            draw.ellipse([18, 16, 28, 26], fill=(34, 197, 94))
            draw.text((36, 12), "GramSetu AI • Mentor Walkthrough Tutorial", font=font_top, fill=(248, 250, 252))
            
            time_str = f"{int(current_sec)//60:02d}:{int(current_sec)%60:02d} / {int(duration_sec)//60:02d}:{int(duration_sec)%60:02d}"
            draw.text((out_width - 160, 12), time_str, font=font_top, fill=(203, 213, 225))
            
            # Bottom persistent HUD banner
            bar_height = 86
            draw.rectangle([0, out_height - bar_height, out_width, out_height], fill=(15, 23, 42, 235))
            draw.rectangle([0, out_height - bar_height, out_width, out_height - bar_height + 2], fill=(34, 197, 94))
            
            # Text lines
            draw.text((24, out_height - bar_height + 8), ch_title, font=font_hud_title, fill=(250, 204, 21))
            draw.text((24, out_height - bar_height + 32), ch_desc, font=font_hud_sec, fill=(248, 250, 252))
            draw.text((24, out_height - bar_height + 54), f"Insight: {ch_takeaway}", font=font_hud_takeaway, fill=(52, 211, 153))
            
            # Animated bottom progress line
            progress_ratio = frame_idx / total_src_frames
            draw.rectangle([0, out_height - 5, int(out_width * progress_ratio), out_height], fill=(34, 197, 94))
            
            # Convert back to BGR for OpenCV
            frame_annotated = cv2.cvtColor(np.array(img_pil), cv2.COLOR_RGB2BGR)
            out.write(frame_annotated)
            written_frames += 1
            
            if written_frames % 500 == 0:
                print(f"Processed {written_frames} frames ({current_sec:.1f}s / {duration_sec:.1f}s)...")
                
        frame_idx += 1

    # 3. Render Outro Slate (3.5 seconds = ~85 frames)
    outro_frames = int(out_fps * 3.5)
    for i in range(outro_frames):
        p = i / outro_frames
        f = make_outro_frame(out_width, out_height, p)
        out.write(f)

    cap.release()
    out.release()
    print(f"SUCCESS: Tutorial video created at {output_path} (Total frames: {written_frames + intro_frames + outro_frames})")

if __name__ == '__main__':
    process_video()
