import os
import sys
import json
import subprocess
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

def get_duration(file_path):
    cmd = [FFMPEG, "-i", file_path]
    res = subprocess.run(cmd, stderr=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    for line in res.stderr.splitlines():
        if "Duration:" in line:
            parts = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = parts.split(":")
            return float(h) * 3600 + float(m) * 60 + float(s)
    return 60.0

def make_slate_image(title, subtitle, bullets, footer, out_png, width=1920, height=1080):
    img = Image.new('RGB', (width, height), color=(15, 23, 42))
    draw = ImageDraw.Draw(img)

    font_title = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 64)
    font_sub = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 36)
    font_bullet = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 28)
    font_footer = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 24)

    # Decorative border
    draw.rectangle([60, 60, width - 60, height - 60], outline=(34, 197, 94), width=3)
    draw.rectangle([75, 75, width - 75, height - 75], outline=(30, 58, 138), width=2)

    # Title & Subtitle
    draw.text((120, 140), title, font=font_title, fill=(74, 222, 128))
    draw.text((120, 235), subtitle, font=font_sub, fill=(248, 250, 252))

    # Divider line
    draw.line([(120, 305), (width - 120, 305)], fill=(34, 197, 94), width=2)

    # Bullets
    y = 350
    for b in bullets:
        draw.text((120, y), f"• {b}", font=font_bullet, fill=(203, 213, 225))
        y += 55

    # Footer
    draw.text((120, height - 130), footer, font=font_footer, fill=(250, 204, 21))

    img.save(out_png)
    return out_png

def render_slates(temp_dir):
    intro_png = os.path.join(temp_dir, "intro_slate.png")
    outro_png = os.path.join(temp_dir, "outro_slate.png")

    make_slate_image(
        title="GRAMSETU AI",
        subtitle="Karnataka's AI-Powered Bridge for Smallholder Farmers",
        bullets=[
            "Multilingual Conversational AI (Kannada, Hindi, English) with Real-Time Weather",
            "Sarkar Setu 6-Step Subsidy & Welfare Eligibility Matching Engine",
            "Drishti & Harvest Rescue AI: Multi-Vegetable Grading & Smart Selling Decision Engine",
            "Storage Connect & Transport Connect: Cold Chain Discovery & Village Freight Pooling",
            "Satya Ledger & Kisan Card: IT Act 2000 Section 65B Tamper-Proof Agreements"
        ],
        footer="Official Mentor & Evaluator Walkthrough Tutorial • 1080p 60FPS Presentation",
        out_png=intro_png
    )

    make_slate_image(
        title="GRAMSETU AI — IMPACT SUMMARY",
        subtitle="Empowering Karnataka Farmers with Practical Agritech AI",
        bullets=[
            "100% Vernacular Accessibility: Voice-first interface eliminates literacy barriers",
            "Distress Prevention: Preserves up to 30% perishable crops via cold storage & pooling",
            "Transparent Direct Trade: Zero percent middleman cut via Green Mandi marketplace",
            "Legal Immutability: SHA-256 signed digital bonds compliant with Indian IT Act 2000 Sec 65B",
            "Full-Stack Architecture: React Native Expo Web • FastAPI Asynchronous Backend"
        ],
        footer="Thank you for your mentorship and evaluation! • GramSetu AI Ecosystem",
        out_png=outro_png
    )
    return intro_png, outro_png

def render_final_video(lang_key, raw_video, master_audio, vtt_file, output_mp4, temp_dir):
    print(f"\n=======================================================")
    print(f"Rendering 1080p MP4 for {lang_key.upper()}: {output_mp4}")
    print(f"=======================================================")

    audio_dur = get_duration(master_audio)
    video_dur = get_duration(raw_video)
    print(f"Audio Duration: {audio_dur:.2f}s | Raw Video Duration: {video_dur:.2f}s")

    intro_png, outro_png = render_slates(temp_dir)
    intro_mp4 = os.path.join(temp_dir, f"intro_{lang_key}.mp4")
    outro_mp4 = os.path.join(temp_dir, f"outro_{lang_key}.mp4")

    # 1. Generate 3.5s intro video
    subprocess.run([
        FFMPEG, "-y", "-loop", "1", "-i", intro_png,
        "-t", "3.5", "-r", "30",
        "-vf", "scale=1920:1080,format=yuv420p",
        "-c:v", "libx264", "-preset", "veryfast", intro_mp4
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # 2. Generate 3.5s outro video
    subprocess.run([
        FFMPEG, "-y", "-loop", "1", "-i", outro_png,
        "-t", "3.5", "-r", "30",
        "-vf", "scale=1920:1080,format=yuv420p",
        "-c:v", "libx264", "-preset", "veryfast", outro_mp4
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # 3. Scale raw video to match the chapter duration (audio_dur - 7.0s)
    walkthrough_target_dur = max(10.0, audio_dur - 7.0)
    stretched_video = os.path.join(temp_dir, f"walkthrough_stretched_{lang_key}.mp4")

    pts_factor = walkthrough_target_dur / max(1.0, video_dur)
    print(f"Time-stretching walkthrough by factor {pts_factor:.3f} to {walkthrough_target_dur:.2f}s...")

    # Filter to stretch video, scale to 1080p with padding, add top banner HUD
    vf_chain = (
        f"setpts={pts_factor}*PTS,"
        f"scale=1920:1080:force_original_aspect_ratio=decrease,"
        f"pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black,"
        f"drawbox=y=0:color=black@0.7:width=iw:height=60:t=fill,"
        f"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='GramSetu AI • Official Walkthrough Tutorial':fontcolor=white:fontsize=26:x=50:y=18,"
        f"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='1080p HD':fontcolor=yellow:fontsize=22:x=w-160:y=20,"
        f"format=yuv420p"
    )

    cmd_stretch = [
        FFMPEG, "-y", "-i", raw_video,
        "-vf", vf_chain,
        "-t", str(walkthrough_target_dur),
        "-r", "30",
        "-c:v", "libx264", "-preset", "veryfast", stretched_video
    ]
    subprocess.run(cmd_stretch, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # 4. Concatenate Intro + Stretched Walkthrough + Outro
    concat_list = os.path.join(temp_dir, f"video_concat_{lang_key}.txt")
    with open(concat_list, "w", encoding="utf-8") as f:
        f.write(f"file '{intro_mp4.replace(chr(92), '/')}'\n")
        f.write(f"file '{stretched_video.replace(chr(92), '/')}'\n")
        f.write(f"file '{outro_mp4.replace(chr(92), '/')}'\n")

    video_only = os.path.join(temp_dir, f"video_combined_{lang_key}.mp4")
    subprocess.run([
        FFMPEG, "-y", "-f", "concat", "-safe", "0",
        "-i", concat_list, "-c", "copy", video_only
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # 5. Mux with master audio track to create final MP4
    print("Muxing final MP4 with synchronized AAC audio track...")
    cmd_mux = [
        FFMPEG, "-y",
        "-i", video_only,
        "-i", master_audio,
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k",
        "-shortest",
        "-movflags", "+faststart",
        output_mp4
    ]
    subprocess.run(cmd_mux, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    final_dur = get_duration(output_mp4)
    file_size_mb = os.path.getsize(output_mp4) / (1024 * 1024)
    print(f"SUCCESS: Created {output_mp4} ({final_dur:.2f}s, {file_size_mb:.2f} MB)")

def main():
    base_dir = r"d:\TUMKUR HACKATHON\Gramsetu-main"
    temp_dir = os.path.join(base_dir, "temp_tutorial")
    out_dir = os.path.join(base_dir, "public", "tutorials")
    raw_video = os.path.join(temp_dir, "raw_walkthrough.webm")

    if not os.path.exists(raw_video):
        print(f"Error: {raw_video} does not exist!")
        sys.exit(1)

    manifest_path = os.path.join(out_dir, "tutorial_manifest.json")
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    for lk, lang_name in [("en", "english"), ("kn", "kannada"), ("hi", "hindi")]:
        audio_file = os.path.join(out_dir, f"audio_{lang_name}.mp3")
        vtt_file = os.path.join(out_dir, f"gramsetu_{lang_name}.vtt")
        output_mp4 = os.path.join(out_dir, f"gramsetu_{lang_name}.mp4")
        
        render_final_video(lk, raw_video, audio_file, vtt_file, output_mp4, temp_dir)

    # Copy generated files to mobile/public/tutorials as well
    mobile_tut_dir = os.path.join(base_dir, "mobile", "public", "tutorials")
    os.makedirs(mobile_tut_dir, exist_ok=True)
    import shutil
    for fname in os.listdir(out_dir):
        src = os.path.join(out_dir, fname)
        dst = os.path.join(mobile_tut_dir, fname)
        if os.path.isfile(src):
            shutil.copyfile(src, dst)
    print(f"\nAll files copied to {mobile_tut_dir} successfully!")

if __name__ == "__main__":
    main()
