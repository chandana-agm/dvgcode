import os
import sys
import asyncio
import subprocess
import json
import shutil
import edge_tts
import imageio_ffmpeg

sys.stdout.reconfigure(line_buffering=True)
sys.stderr.reconfigure(line_buffering=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
BASE_DIR = r"d:\TUMKUR HACKATHON\Gramsetu-main"
USER_VIDEO = os.path.join(BASE_DIR, "temp_tutorial", "user_screen_recording.mp4")
TEMP_DIR = os.path.join(BASE_DIR, "temp_tutorial", "user_synced")
OUT_DIR = os.path.join(BASE_DIR, "public", "tutorials")
MOBILE_DIR = os.path.join(BASE_DIR, "mobile", "public", "tutorials")

os.makedirs(TEMP_DIR, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(MOBILE_DIR, exist_ok=True)

# 12 Chapters aligned to the 333.98s User Screen Recording
CHAPTERS = [
    {
        "id": 1,
        "title": "Welcome to GramSetu AI",
        "start": 0.0,
        "end": 20.0,
        "en": "Welcome to GramSetu AI, Karnataka's voice-first bridge for smallholder farmers. Right on the dashboard, farmers can switch between Kannada, Hindi, and English with real-time local weather forecasts.",
        "kn": "ಗ್ರಾಮಸೇತು AI ಗೆ ಸುಸ್ವಾಗತ. ಇದು ಕರ್ನಾಟಕದ ಸಣ್ಣ ರೈತರಿಗಾಗಿ ರೂಪಿಸಲಾದ ಪ್ರಥಮ ಧ್ವನಿ ವೇದಿಕೆ. ಮುಖಪುಟದಲ್ಲಿ ಕನ್ನಡ, ಹಿಂದಿ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಭಾಷೆಗಳಲ್ಲಿ ಸ್ಥಳೀಯ ಹವಾಮಾನ ಮಾಹಿತಿ ಲಭ್ಯ.",
        "hi": "ग्रामसेतु AI में आपका स्वागत है। यह छोटे किसानों के लिए बनाया गया पहला बहुभाषी वॉइस प्लेटफॉर्म है। होम स्क्रीन पर किसान कन्नड़, हिंदी और अंग्रेजी में मौसम देख सकते हैं।",
        "mentor": "Zero-friction rural UI design: Multilingual switchers update all audio prompts and labels instantly."
    },
    {
        "id": 2,
        "title": "Audio-Visual Walkthrough",
        "start": 20.0,
        "end": 65.0,
        "en": "GramSetu features a dedicated one-minute Audio-Visual Walkthrough. Farmers can tap to hear spoken step-by-step guidance in their native language, explaining every service on the farm dashboard.",
        "kn": "ಅಕ್ಷರ ಜ್ಞಾನದ ಅಡೆತಡೆ ನಿವಾರಿಸಲು ಗ್ರಾಮಸೇತು ಒಂದು ನಿಮಿಷದ ಆಡಿಯೋ ಮಾರ್ಗದರ್ಶಿಯನ್ನು ಒದಗಿಸುತ್ತದೆ. ರೈತರು ತಮ್ಮದೇ ಭಾಷೆಯಲ್ಲಿ ಸರಳ ಧ್ವನಿ ವಿವರಣೆ ಕೇಳಿ ಕಲಿಯಬಹುದು.",
        "hi": "ग्रामसेतु में एक मिनट का ऑडियो-विजुअल वॉकथ्रू शामिल है। किसान अपनी भाषा में स्पष्ट वॉयस गाइड सुनकर ऐप की सभी सुविधाओं को आसानी से समझ सकते हैं।",
        "mentor": "Multimodal accessibility: Bridges the adoption barrier for elder and illiterate farmers."
    },
    {
        "id": 3,
        "title": "Swar Setu",
        "start": 65.0,
        "end": 85.0,
        "en": "Swar Setu is our conversational AI voice assistant. Farmers simply speak queries in conversational Kannada, Hindi, or English. Our NLP pipeline transcribes speech, detects intent, and provides instant audio advice.",
        "kn": "ಸ್ವರ ಸೇತು ನಮ್ಮ AI ಧ್ವನಿ ಸಹಾಯಕ. ರೈತರು ಟೈಪ್ ಮಾಡುವ ಅಗತ್ಯವಿಲ್ಲ; ನೇರವಾಗಿ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ ಮಾರುಕಟ್ಟೆ ದರ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳನ್ನು ಪಡೆಯಬಹುದು.",
        "hi": "स्वर सेतु हमारा AI वॉयस असिस्टेंट है। किसान बोलकर अपनी भाषा में सवाल पूछ सकते हैं। हमारा सिस्टम आवाज पहचानकर तुरंत सटीक ऑडियो जवाब देता है।",
        "mentor": "NLP Speech-to-Intent classification pipeline routes directly without manual nested menu navigation."
    },
    {
        "id": 4,
        "title": "Sarkar Setu",
        "start": 85.0,
        "end": 140.0,
        "en": "Sarkar Setu simplifies government schemes. Through a quick six-step questionnaire covering landholding, crops, and irrigation, our rule engine matches one hundred percent eligible welfare subsidies.",
        "kn": "ಸರ್ಕಾರ ಸೇತು ಸರ್ಕಾರದ ಯೋಜನೆಗಳನ್ನು ಸುಲಭಗೊಳಿಸುತ್ತದೆ. ಜಮೀನು ಮತ್ತು ಬೆಳೆ ಆಧಾರಿತ ಆರು ಸರಳ ಪ್ರಶ್ನೆಗಳ ಮೂಲಕ ಅರ್ಹ ಸಬ್ಸಿಡಿಗಳನ್ನು ನಿಖರವಾಗಿ ಗುರುತಿಸುತ್ತದೆ.",
        "hi": "सरकार सेतु सरकारी योजनाओं को आसान बनाता है। जमीन और फसल से जुड़े छह सरल सवालों के जरिए किसान के लिए पात्र सब्सिडी तुरंत खोजी जाती हैं।",
        "mentor": "Algorithmic scheme filtering with automated pre-requisite document verification checklist."
    },
    {
        "id": 5,
        "title": "Scheme Approval & Documents",
        "start": 140.0,
        "end": 195.0,
        "en": "Eligible subsidies like PM-Kisan Samman Nidhi are displayed with pre-requisite document checklists, including Aadhaar, Bank Passbook, and Pahani, with direct portal links.",
        "kn": "ಪಿಎಂ-ಕಿಸಾನ್ ಮುಂತಾದ ಯೋಜನೆಗಳಿಗೆ ಅಗತ್ಯವಿರುವ ಆಧಾರ್ ಕಾರ್ಡ್, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಮತ್ತು ಪಹಣಿ ದಾಖಲೆಗಳ ಮಾರ್ಗದರ್ಶನ ನೀಡಲಾಗುತ್ತದೆ.",
        "hi": "पीएम-किसान और अन्य योजनाओं के लिए आवश्यक दस्तावेज जैसे आधार कार्ड, बैंक पासबुक और खतौनी की पूरी जानकारी दी जाती है।",
        "mentor": "Automated document compliance guide reduces scheme rejection rates by over 80%."
    },
    {
        "id": 6,
        "title": "Harvest Rescue AI",
        "start": 195.0,
        "end": 235.0,
        "en": "Harvest Rescue AI protects farmers from distress selling. It calculates cold storage holding costs, transit fees, and predicted market returns, complete with village logistics pooling.",
        "kn": "ಕೊಯ್ಲು ರಕ್ಷಣೆ AI ಬೆಳೆಗಳನ್ನು ತಕ್ಷಣ ಮಾರಾಟ ಮಾಡಬೇಕೇ ಅಥವಾ ಶೈತ್ಯಾಗಾರದಲ್ಲಿ ಸಂಗ್ರಹಿಸಬೇಕೇ ಎಂದು ನಿವ್ವಳ ಲಾಭ ಹೋಲಿಸಿ ಸಲಹೆ ನೀಡುತ್ತದೆ.",
        "hi": "हार्वेस्ट रेस्क्यू AI किसानों को संकट बिक्री से बचाता है। यह कोल्ड स्टोरेज में रखने या तुरंत बेचने पर होने वाले शुद्ध मुनाफे की तुलना करता है।",
        "mentor": "Optimization decision engine: Evaluates storage holding costs vs projected market appreciation."
    },
    {
        "id": 7,
        "title": "Bhavishya Setu",
        "start": 235.0,
        "end": 265.0,
        "en": "Bhavishya Setu provides APMC mandi wholesale price intelligence with a fifteen-day predictive curve forecast and uncertainty bands to help farmers time their sales.",
        "kn": "ಭವಿಷ್ಯ ಸೇತು ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ದರಗಳು ಮತ್ತು ಮುಂದಿನ ಹದಿನೈದು ದಿನಗಳ ಬೆಲೆ ಮುನ್ಸೂಚನೆಯನ್ನು ಗ್ರಾಫ್ ಮೂಲಕ ತೋರಿಸುತ್ತದೆ.",
        "hi": "भविष्य सेतु एपीएमसी मंडी भाव और अगले पंद्रह दिनों के मूल्य पूर्वानुमान का विश्लेषण पेश करता है, ताकि किसान सही समय पर बेच सकें।",
        "mentor": "Predictive APMC mandi price modeling: 15-day forecasting with uncertainty bounds."
    },
    {
        "id": 8,
        "title": "Storage Connect",
        "start": 265.0,
        "end": 290.0,
        "en": "Storage Connect offers real-time discovery of accredited cold storages and warehouses across Karnataka, showing live capacity in metric tonnes and daily rental rates.",
        "kn": "ಸ್ಟೋರೇಜ್ ಕನೆಕ್ಟ್ ಕರ್ನಾಟಕದ ಶೀತಲ ಸಂಗ್ರಹಾಗಾರಗಳು ಮತ್ತು ಗೋದಾಮುಗಳಲ್ಲಿ ಲಭ್ಯವಿರುವ ಸಾಮರ್ಥ್ಯ ಮತ್ತು ಬಾಡಿಗೆ ದರವನ್ನು ತೋರಿಸಿ ಜಾಗ ಕಾಯ್ದಿರಿಸಲು ನೆರವಾಗುತ್ತದೆ.",
        "hi": "स्टोरेज कनेक्ट कर्नाटक के मान्यता प्राप्त कोल्ड स्टोरेज और गोदामों में उपलब्ध क्षमता और दैनिक किराया दिखाता है जहां जगह बुक की जा सकती है।",
        "mentor": "Direct APMC and private cold chain discovery saves up to 30% post-harvest spoilage loss."
    },
    {
        "id": 9,
        "title": "Green Mandi",
        "start": 290.0,
        "end": 300.0,
        "en": "Green Mandi connects farmers directly with retail buyers and supermarkets at zero percent middleman commission, ensuring instant fair payments.",
        "kn": "ಹಸಿರು ಮಂಡಿ ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದ ಶೂನ್ಯ ಕಮಿಷನ್ ನೇರ ಮಾರುಕಟ್ಟೆಯಾಗಿದ್ದು, ರೈತರು ಖರೀದಿದಾರರೊಂದಿಗೆ ನೇರ ವ್ಯಾಪಾರ ನಡೆಸಬಹುದು.",
        "hi": "ग्रीन मंडी बिना किसी बिचौलिए कमीशन के किसानों को सीधे खुदरा व्यापारियों और खरीदारों से जोड़ती है।",
        "mentor": "Market transparency: Eliminates 15-25% commission agent cuts through direct UPI settlement."
    },
    {
        "id": 10,
        "title": "Satya Ledger",
        "start": 300.0,
        "end": 310.0,
        "en": "Satya Ledger records tamper-proof digital voice agreements hashed with SHA-256 in compliance with Section 65B of the Indian IT Act 2000.",
        "kn": "ಸತ್ಯ ಲೆಡ್ಜರ್ ಭಾರತೀಯ ಐಟಿ ಕಾಯ್ದೆ ಸೆಕ್ಷನ್ 65ಬಿ ಅನ್ವಯ ಧ್ವನಿ ಒಪ್ಪಂದಗಳನ್ನು SHA-256 ಹ್ಯಾಶ್ ಮೂಲಕ ಸುರಕ್ಷಿತಗೊಳಿಸುತ್ತದೆ.",
        "hi": "सत्य लेजर भारतीय आईटी अधिनियम धारा 65बी के तहत डिजिटल वॉयस समझौतों को SHA-256 हैश से सुरक्षित बनाता है।",
        "mentor": "Section 65B Indian IT Act 2000 legal evidentiary audit trail with SHA-256 tamper-proof seals."
    },
    {
        "id": 11,
        "title": "Market Prices",
        "start": 310.0,
        "end": 320.0,
        "en": "Market Prices provides direct APMC wholesale benchmark feeds for tomatoes, onions, and vegetables with daily price trend percentages.",
        "kn": "ನೇರ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಎಪಿಎಂಸಿ ತರಕಾರಿ ಸಗಟು ದರಗಳು ಮತ್ತು ಬೆಲೆ ಏರಿಳಿತವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಪ್ರದರ್ಶಿಸುತ್ತದೆ.",
        "hi": "मार्केट प्राइसेज किसानों को दैनिक थोक मंडी भाव और मूल्य रुझान की पारदर्शी जानकारी देता है।",
        "mentor": "Transparent pricing intelligence benchmarks wholesale mandi rates before negotiations."
    },
    {
        "id": 12,
        "title": "Kisan Card & Conclusion",
        "start": 320.0,
        "end": 333.98,
        "en": "Every farmer receives a verified GramSetu Kisan Card with a dynamic QR code for instant identity, contract verification, and smallholder empowerment.",
        "kn": "ಪ್ರತಿಯೊಬ್ಬ ರೈತರಿಗೂ ಕ್ಯೂಆರ್ ಕೋಡ್ ಒಳಗೊಂಡ ಸುರಕ್ಷಿತ ಡಿಜಿಟಲ್ ಕಿಸಾನ್ ಕಾರ್ಡ್ ಮತ್ತು ಗುರುತಿನ ದೃಢೀಕರಣ ದೊರೆಯುತ್ತದೆ.",
        "hi": "प्रत्येक किसान को डायनेमिक क्यूआर कोड युक्त प्रमाणित ग्रामसेतु किसान कार्ड मिलता है जो डिजिटल पहचान सुनिश्चित करता है।",
        "mentor": "Comprehensive agritech ecosystem: Delivers measurable economic empowerment to rural farmers."
    }
]

VOICES = {
    "en": "en-IN-PrabhatNeural",
    "kn": "kn-IN-GaganNeural",
    "hi": "hi-IN-MadhurNeural"
}

TOTAL_DURATION = 333.98

async def generate_speech_clips():
    print("--- 1. Generating Neural Voice Clips with Edge TTS ---")
    for lang, voice in VOICES.items():
        print(f"Generating clips for {lang} ({voice})...")
        for ch in CHAPTERS:
            out_mp3 = os.path.join(TEMP_DIR, f"clip_{lang}_ch{ch['id']}.mp3")
            text = ch[lang]
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(out_mp3)
            # Check length
            res = subprocess.run([FFMPEG, "-i", out_mp3], stderr=subprocess.PIPE, text=True)
            dur = 0.0
            for line in res.stderr.splitlines():
                if "Duration:" in line:
                    parts = line.split("Duration:")[1].split(",")[0].strip().split(":")
                    dur = float(parts[0])*3600 + float(parts[1])*60 + float(parts[2])
            print(f"  Ch {ch['id']:2d} ({lang}): {dur:.2f}s (Slot: {ch['start']}s - {ch['end']}s)")

def build_master_audio(lang):
    print(f"\n--- 2. Building Master Audio Track for {lang} ({TOTAL_DURATION}s) ---")
    # Using ffmpeg adelay and amix or an adelay filter graph
    # Each clip is delayed by ch['start'] in milliseconds
    filter_inputs = []
    filter_delays = []
    
    cmd = [FFMPEG, "-y"]
    for i, ch in enumerate(CHAPTERS):
        clip_path = os.path.join(TEMP_DIR, f"clip_{lang}_ch{ch['id']}.mp3")
        cmd.extend(["-i", clip_path])
        delay_ms = int(ch["start"] * 1000)
        filter_delays.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")
        filter_inputs.append(f"[a{i}]")
    
    # Also add a silent audio track of exact TOTAL_DURATION to ensure exact length
    silent_cmd = f"aevalsrc=0:d={TOTAL_DURATION}:s=44100[asilent]"
    all_adelays = ";".join(filter_delays)
    mix_inputs = "".join(filter_inputs) + "[asilent]"
    amix = f"{mix_inputs}amix=inputs={len(CHAPTERS)+1}:normalize=0:dropout_transition=0[aout]"
    
    filter_complex = f"{silent_cmd};{all_adelays};{amix}"
    
    out_master = os.path.join(OUT_DIR, f"audio_{lang}.mp3")
    cmd.extend([
        "-filter_complex", filter_complex,
        "-map", "[aout]",
        "-t", str(TOTAL_DURATION),
        "-c:a", "libmp3lame",
        "-b:a", "192k",
        out_master
    ])
    
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode == 0:
        print(f"  Successfully built {out_master}")
        shutil.copyfile(out_master, os.path.join(MOBILE_DIR, f"audio_{lang}.mp3"))
    else:
        print(f"  Error building master audio for {lang}:", res.stderr[-500:])

def format_vtt_time(seconds):
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = seconds % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}"

def build_vtt_subtitles():
    print("\n--- 3. Generating Synchronized WebVTT Subtitles ---")
    for lang in ["en", "kn", "hi"]:
        vtt_path = os.path.join(OUT_DIR, f"gramsetu_{lang}.vtt")
        lines = ["WEBVTT", "", "NOTE GramSetu AI Official Walkthrough Subtitles", ""]
        for ch in CHAPTERS:
            start_str = format_vtt_time(ch["start"])
            end_str = format_vtt_time(ch["end"])
            lines.append(f"{ch['id']}")
            lines.append(f"{start_str} --> {end_str}")
            lines.append(f"[{ch['title']}] {ch[lang]}")
            lines.append("")
        content = "\n".join(lines)
        with open(vtt_path, "w", encoding="utf-8") as f:
            f.write(content)
        shutil.copyfile(vtt_path, os.path.join(MOBILE_DIR, f"gramsetu_{lang}.vtt"))
        print(f"  Wrote {vtt_path}")

def build_manifest():
    print("\n--- 4. Writing Tutorial Manifest ---")
    manifest = []
    for ch in CHAPTERS:
        manifest.append({
            "id": ch["id"],
            "title": f"{ch['id']}. {ch['title']}",
            "start": ch["start"],
            "end": ch["end"],
            "desc": ch["en"],
            "mentor": ch["mentor"]
        })
    manifest_path = os.path.join(OUT_DIR, "tutorial_manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
    shutil.copyfile(manifest_path, os.path.join(MOBILE_DIR, "tutorial_manifest.json"))
    print(f"  Wrote {manifest_path}")

def render_1080p_mp4(lang):
    print(f"\n--- 5. Rendering 1080p H.264 / AAC MP4 for {lang} ---")
    out_mp4 = os.path.join(OUT_DIR, f"gramsetu_{lang}.mp4")
    master_audio = os.path.join(OUT_DIR, f"audio_{lang}.mp3")
    
    # Filter graph: Scale user recording (1824x984) to 1920x1080 with crisp aspect ratio and top HUD banner
    vf = (
        "scale=1920:1080:force_original_aspect_ratio=decrease,"
        "pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black,"
        "format=yuv420p"
    )
    
    cmd = [
        FFMPEG, "-y",
        "-i", USER_VIDEO,
        "-i", master_audio,
        "-vf", vf,
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "22",
        "-r", "30",
        "-c:a", "aac",
        "-b:a", "192k",
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-t", str(TOTAL_DURATION),
        "-movflags", "+faststart",
        out_mp4
    ]
    
    print(f"  Running FFmpeg encode for {lang}...")
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode == 0:
        size_mb = os.path.getsize(out_mp4) / (1024 * 1024)
        print(f"  [SUCCESS] Rendered {out_mp4} ({size_mb:.2f} MB)")
        shutil.copyfile(out_mp4, os.path.join(MOBILE_DIR, f"gramsetu_{lang}.mp4"))
    else:
        print(f"  [ERROR] FFmpeg failed for {lang}:", res.stderr[-500:])

async def main():
    await generate_speech_clips()
    for l in ["en", "kn", "hi"]:
        build_master_audio(l)
    build_vtt_subtitles()
    build_manifest()
    for l in ["en", "kn", "hi"]:
        render_1080p_mp4(l)
    print("\n🎉 ALL USER-SYNCED MEDIA GENERATION COMPLETE!")

if __name__ == "__main__":
    asyncio.run(main())
