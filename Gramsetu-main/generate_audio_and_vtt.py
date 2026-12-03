import os
import asyncio
import subprocess
import json
import edge_tts
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

CHAPTERS = [
    {
        "id": 1,
        "title": "Welcome to GramSetu AI",
        "route": "/",
        "en": "Welcome to GramSetu AI, Karnataka's voice-first intelligence platform built for smallholder farmers. On the home dashboard, farmers can effortlessly switch between Kannada, Hindi, and English. The application provides localized real-time weather forecasts, ensuring immediate agricultural utility.",
        "kn": "ಗ್ರಾಮಸೇತು AI ಗೆ ಸುಸ್ವಾಗತ. ಇದು ಕರ್ನಾಟಕದ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರಿಗಾಗಿ ರೂಪಿಸಲಾದ ಪ್ರಥಮ ಧ್ವನಿ ಆಧಾರಿತ ಕೃಷಿ ವೇದಿಕೆ. ಮುಖಪುಟದಲ್ಲಿ ರೈತರು ಸುಲಭವಾಗಿ ಕನ್ನಡ, ಹಿಂದಿ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಭಾಷೆಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಬಹುದು ಹಾಗೂ ನೈಜ ಸಮಯದ ಸ್ಥಳೀಯ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಪಡೆಯಬಹುದು.",
        "hi": "ग्रामसेतु AI में आपका स्वागत है। यह कर्नाटक के छोटे किसानों के लिए बनाया गया पहला वॉइस-फर्स्ट कृषि मंच है। होम स्क्रीन पर किसान आसानी से कन्नड़, हिंदी और अंग्रेजी भाषा चुन सकते हैं और लाइव स्थानीय मौसम पूर्वानुमान देख सकते हैं।"
    },
    {
        "id": 2,
        "title": "Audio-Visual Walkthrough",
        "route": "/walkthrough",
        "en": "To eliminate literacy and technology barriers, GramSetu includes a dedicated one-minute Audio-Visual Walkthrough. Farmers can tap to hear step-by-step spoken instructions in their native language, guiding them through every feature of the app.",
        "kn": "ಅಕ್ಷರ ಜ್ಞಾನ ಮತ್ತು ಡಿಜಿಟಲ್ ಅಡೆತಡೆಗಳನ್ನು ನಿವಾರಿಸಲು ಗ್ರಾಮಸೇತು ಒಂದು ನಿಮಿಷದ ಆಡಿಯೋ-ವಿಶುಯಲ್ ಮಾರ್ಗದರ್ಶಿಯನ್ನು ಒದಗಿಸುತ್ತದೆ. ರೈತರು ತಮ್ಮದೇ ಭಾಷೆಯಲ್ಲಿ ಸಂಪೂರ್ಣ ಧ್ವನಿ ವಿವರಣೆಯನ್ನು ಆಲಿಸಿ ಅಪ್ಲಿಕೇಶನ್ ಬಳಸುವುದನ್ನು ಕಲಿಯಬಹುದು.",
        "hi": "डिजिटल साक्षरता की बाधा को दूर करने के लिए, ग्रामसेतु 1 मिनट का ऑडियो-विजुअल वॉकथ्रू प्रदान करता है। किसान अपनी भाषा में स्पष्ट वॉयस गाइड सुनकर ऐप के सभी फीचर्स को आसानी से समझ सकते हैं।"
    },
    {
        "id": 3,
        "title": "Swar Setu",
        "route": "/swar",
        "en": "Swar Setu is our conversational AI voice assistant. Farmers do not need to type; they simply speak their queries in conversational Kannada, Hindi, or English. Our NLP pipeline transcribes the voice, determines the agricultural intent, and provides instant audio guidance.",
        "kn": "ಸ್ವರ ಸೇತು ನಮ್ಮ ಸಂವಾದಾತ್ಮಕ AI ಧ್ವನಿ ಸಹಾಯಕವಾಗಿದೆ. ರೈತರು ಟೈಪ್ ಮಾಡುವ ಅಗತ್ಯವಿಲ್ಲ; ತಮ್ಮ ಆಡುಮಾತಿನ ಕನ್ನಡ ಅಥವಾ ಹಿಂದಿಯಲ್ಲಿ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಬಹುದು. ನಮ್ಮ AI ರೈತರ ಧ್ವನಿಯನ್ನು ಗ್ರಹಿಸಿ ತಕ್ಷಣವೇ ಧ್ವನಿ ಮೂಲಕ ನಿಖರ ಪರಿಹಾರ ನೀಡುತ್ತದೆ.",
        "hi": "स्वर सेतु हमारा AI वॉइस असिस्टेंट है। किसानों को टाइप करने की जरूरत नहीं है; वे सीधे बोलकर अपनी भाषा में सवाल पूछ सकते हैं। AI इरादे को पहचानकर तुरंत सही जानकारी और वॉयस जवाब देता है।"
    },
    {
        "id": 4,
        "title": "Sarkar Setu",
        "route": "/schemes",
        "en": "Sarkar Setu removes bureaucratic friction from government welfare. Through a simple six-step questionnaire covering landholding, crops, and irrigation, our smart rule engine matches one hundred percent eligible subsidies like PM-Kisan Samman Nidhi and Raitha Siri, complete with required document checklists.",
        "kn": "ಸರ್ಕಾರ ಸೇತು ಸರ್ಕಾರದ ಸಬ್ಸಿಡಿ ಮತ್ತು ಯೋಜನೆಗಳನ್ನು ಸುಲಭಗೊಳಿಸುತ್ತದೆ. ರೈತರ ಜಮೀನು, ಬೆಳೆ ಮತ್ತು ನೀರಾವರಿ ಆಧಾರಿತ ಸರಳ ಪ್ರಶ್ನಾವಳಿಯ ಮೂಲಕ, ಪಿಎಂ-ಕಿಸಾನ್ ಮತ್ತು ರೈತ ಸಿರಿ ಮುಂತಾದ ಅರ್ಹ ಯೋಜನೆಗಳನ್ನು ನಿಖರವಾಗಿ ಗುರುತಿಸಿ ಅಗತ್ಯ ದಾಖಲೆಗಳ ಪಟ್ಟಿಯನ್ನು ಒದಗಿಸುತ್ತದೆ.",
        "hi": "सरकार सेतु सरकारी योजनाओं की प्रक्रिया को आसान बनाता है। 6 सरल चरणों में जमीन और फसल की जानकारी देकर, हमारा नियम इंजन पीएम-किसान और रैथा सिरी जैसी 100% पात्र योजनाओं की सूची और जरूरी दस्तावेज़ बताता है।"
    },
    {
        "id": 5,
        "title": "Drishti AI",
        "route": "/scan",
        "en": "Drishti AI delivers computer vision crop intelligence for Tomato, Maize, and Whole Red Gram. By uploading a harvest photograph, the deep learning pipeline analyzes morphology, detects defects, grades produce into Grade A, B, or C, and generates a verifiable quality audit report.",
        "kn": "ದೃಷ್ಟಿ AI ಟೊಮೆಟೊ, ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ತೊಗರಿ ಬೆಳೆಗಳ ಗುಣಮಟ್ಟ ತಪಾಸಣೆಗೆ ಕಂಪ್ಯೂಟರ್ ವಿಷನ್ ತಂತ್ರಜ್ಞಾನ ಒದಗಿಸುತ್ತದೆ. ಬೆಳೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡುವ ಮೂಲಕ, ದೋಷಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ ಗ್ರೇಡ್ ಎ, ಬಿ ಅಥವಾ ಸಿ ಎಂದು ವರ್ಗೀಕರಿಸಿ ಅಧಿಕೃತ ವರದಿ ನೀಡುತ್ತದೆ.",
        "hi": "दृष्टि AI टमाटर, मक्का और अरहर दाल के लिए कंप्यूटर विज़न आधारित गुणवत्ता ग्रेडिंग प्रदान करता है। फसल की फोटो अपलोड करते ही AI दोषों की पहचान करता है, ग्रेड A, B या C निर्धारित करता है और डिजिटल रिपोर्ट तैयार करता है।"
    },
    {
        "id": 6,
        "title": "Bhavishya Setu",
        "route": "/bhavishya",
        "en": "Bhavishya Setu provides APMC mandi wholesale price intelligence with a fifteen-day predictive forecast. Combining historical market arrivals, seasonality, and climate metrics, it visualizes projected price trends along with forecast uncertainty bands, helping farmers time their market sales.",
        "kn": "ಭವಿಷ್ಯ ಸೇತು ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಸಗಟು ದರಗಳು ಮತ್ತು ಮುಂದಿನ ಹದಿನೈದು ದಿನಗಳ ಬೆಲೆ ಮುನ್ಸೂಚನೆಯನ್ನು ನೀಡುತ್ತದೆ. ಮಾರುಕಟ್ಟೆ ಇಳುವರಿ ಮತ್ತು ಋತುಮಾನದ ದತ್ತಾಂಶಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ, ರೈತರಿಗೆ ಸೂಕ್ತ ಮಾರಾಟ ಸಮಯವನ್ನು ನಿರ್ಧರಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
        "hi": "भविष्य सेतु एपीएमसी मंडियों के लाइव थोक भाव और अगले 15 दिनों का मूल्य पूर्वानुमान उपलब्ध कराता है। यह मूल्य में उतार-चढ़ाव और अनिश्चितता को दर्शाकर किसानों को सही समय पर फसल बेचने में मदद करता है।"
    },
    {
        "id": 7,
        "title": "Harvest Rescue AI",
        "route": "/harvest-rescue",
        "en": "Harvest Rescue AI resolves the critical harvest dilemma: sell immediately or preserve in cold storage. The decision engine calculates storage costs, transport fees, and predicted price gains, presenting an estimated net-return comparison alongside village transport pooling opportunities.",
        "kn": "ಕೊಯ್ಲು ರಕ್ಷಣೆ AI ಬೆಳೆಗಳನ್ನು ತಕ್ಷಣ ಮಾರಾಟ ಮಾಡಬೇಕೇ ಅಥವಾ ಶೈತ್ಯಾಗಾರದಲ್ಲಿ ಸಂಗ್ರಹಿಸಬೇಕೇ ಎಂದು ನಿರ್ಧರಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಇದು ಸಂಗ್ರಹಣೆ ವೆಚ್ಚ, ಸಾರಿಗೆ ವೆಚ್ಚ ಮತ್ತು ಭವಿಷ್ಯದ ಬೆಲೆ ಏರಿಕೆಯನ್ನು ಲೆಕ್ಕಹಾಕಿ ನಿವ್ವಳ ಲಾಭವನ್ನು ಹೋಲಿಸುತ್ತದೆ.",
        "hi": "हार्वेस्ट रेस्क्यू AI किसानों को तुरंत बेचने या कोल्ड स्टोरेज में रखने का सबसे फायदेमंद फैसला लेने में मदद करता है। यह कुल खर्च और अनुमानित शुद्ध लाभ की तुलना करके ग्राम स्तर पर साझा परिवहन का विकल्प देता है।"
    },
    {
        "id": 8,
        "title": "Storage Connect",
        "route": "/storage",
        "en": "To prevent distress selling and perishable crop spoilage, Storage Connect offers real-time discovery of accredited cold storages and warehouses across Karnataka. Farmers can inspect live available capacity in metric tonnes, check daily rental rates, and instantly reserve space.",
        "kn": "ಸ್ಟೋರೇಜ್ ಕನೆಕ್ಟ್ ಬೆಳೆಗಳ ಹಾಳಾಗುವಿಕೆ ತಡೆಯಲು ಕರ್ನಾಟಕದಾದ್ಯಂತ ಮಾನ್ಯತೆ ಪಡೆದ ಶೀತಲ ಸಂಗ್ರಹಾಗಾರಗಳು ಮತ್ತು ಗೋದಾಮುಗಳನ್ನು ಪತ್ತೆಹಚ್ಚುತ್ತದೆ. ಲಭ್ಯವಿರುವ ಮೆಟ್ರಿಕ್ ಟನ್ ಸಾಮರ್ಥ್ಯ ಮತ್ತು ದಿನದ ಬಾಡಿಗೆ ದರವನ್ನು ಪರಿಶೀಲಿಸಿ ರೈತರು ನೇರವಾಗಿ ಜಾಗ ಕಾಯ್ದಿರಿಸಬಹುದು.",
        "hi": "स्टोरेज कनेक्ट कर्नाटक के सभी प्रमाणित कोल्ड स्टोरेज और वेयरहाउस में लाइव खाली जगह खोजने की सुविधा देता है। किसान प्रति टन दैनिक किराया देखकर तुरंत स्टोरेज स्पेस बुक कर सकते हैं।"
    },
    {
        "id": 9,
        "title": "Transport Connect",
        "route": "/transport",
        "en": "Transport Connect simplifies farm logistics with verified freight options including Tata Ace, Pickup 407, and refrigerated reefer vans. Transparent per-kilometer rates and village pooling enable smallholder farmers to share freight loads and reduce transit costs by up to sixty percent.",
        "kn": "ಟ್ರಾನ್ಸ್‌ಪೋರ್ಟ್ ಕನೆಕ್ಟ್ ಟಾಟಾ ಏಸ್, ಪಿಕಪ್ ಮತ್ತು ರೆಫ್ರಿಜರೇಟೆಡ್ ವಾಹನಗಳ ಮೂಲಕ ಕೃಷಿ ಸರಕು ಸಾಗಣೆಯನ್ನು ಸುಲಭಗೊಳಿಸುತ್ತದೆ. ಪಾರದರ್ಶಕ ಕಿಲೋಮೀಟರ್ ದರಗಳು ಮತ್ತು ಗ್ರಾಮ ಮಟ್ಟದ ವಾಹನ ಹಂಚಿಕೆ ಸಾರಿಗೆ ವೆಚ್ಚವನ್ನು ಶೇಕಡಾ ಅರವತ್ತರಷ್ಟು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.",
        "hi": "ट्रांसपोर्ट कनेक्ट सत्यापित कृषि वाहनों जैसे टाटा एस और रेफ्रिजरेटेड वैन की आसान बुकिंग प्रदान करता है। पारदर्शी प्रति किलोमीटर दरें और विलेज पूलिंग किसानों के परिवहन खर्च को 60% तक कम कर देती हैं।"
    },
    {
        "id": 10,
        "title": "Green Mandi",
        "route": "/greenmandi",
        "en": "Green Mandi is a direct farmer-to-retailer marketplace operating with zero percent commission. Farmers list verified lots with photographs, location, and asking price, connecting directly with institutional buyers, supermarkets, and local merchants for instant fair trade.",
        "kn": "ಹಸಿರು ಮಂಡಿ ಶೂನ್ಯ ಕಮಿಷನ್ ನೇರ ರೈತ-ವ್ಯಾಪಾರಿ ಮಾರುಕಟ್ಟೆಯಾಗಿದೆ. ರೈತರು ತಮ್ಮ ಬೆಳೆಗಳ ವಿವರಗಳನ್ನು ನೇರವಾಗಿ ಪಟ್ಟಿ ಮಾಡಿ ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ಸಗಟು ಖರೀದಿದಾರರು ಮತ್ತು ವ್ಯಾಪಾರಿಗಳೊಂದಿಗೆ ನ್ಯಾಯಯುತ ವ್ಯಾಪಾರ ನಡೆಸಬಹುದು.",
        "hi": "ग्रीन मंडी शून्य प्रतिशत कमीशन वाला सीधा किसान-खरीदार बाज़ार है। किसान अपनी उपज की सीधी लिस्टिंग कर सकते हैं और बिना बिचौलियों के खुदरा व्यापारियों एवं सुपरमार्केट्स को उचित मूल्य पर बेच सकते हैं।"
    },
    {
        "id": 11,
        "title": "Satya Ledger",
        "route": "/ledger",
        "en": "Satya Ledger establishes tamper-proof digital trade agreements. When farmers and buyers agree on price, a voice agreement is recorded, timestamped, and hashed using SHA-256 in compliance with Section 65B of the Indian IT Act 2000, issuing a verifiable digital Kisan Card with dynamic QR verification.",
        "kn": "ಸತ್ಯ ಲೆಡ್ಜರ್ ವಂಚನೆ-ಮುಕ್ತ ಡಿಜಿಟಲ್ ವ್ಯಾಪಾರ ಒಪ್ಪಂದಗಳನ್ನು ಸೃಷ್ಟಿಸುತ್ತದೆ. ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಮೂಲಕ ಬೆಲೆ ಒಪ್ಪಂದವನ್ನು ದಾಖಲಿಸಿ, ಭಾರತೀಯ ಐಟಿ ಕಾಯ್ದೆ ಸೆಕ್ಷನ್ 65ಬಿ ಅನ್ವಯ SHA-256 ಹ್ಯಾಶ್ ಸೀಲ್ ಮಾಡಲಾಗುತ್ತದೆ ಹಾಗೂ ಕ್ಯೂಆರ್ ಕೋಡ್ ಸಹಿತ ಕಿಸಾನ್ ಕಾರ್ಡ್ ನೀಡಲಾಗುತ್ತದೆ.",
        "hi": "सत्य लेजर डिजिटल अनुबंधों के माध्यम से धोखाधड़ी को रोकता है। किसान और खरीदार के बीच हुई बातचीत को भारतीय आईटी अधिनियम की धारा 65B के तहत SHA-256 हैश द्वारा सुरक्षित किया जाता है और क्यूआर कोड वाला किसान कार्ड जारी होता है।"
    },
    {
        "id": 12,
        "title": "Conclusion",
        "route": "/(tabs)/profile",
        "en": "GramSetu AI unites voice intelligence, subsidy access, post-harvest logistics, and legally binding digital trust into one accessible platform. By empowering smallholder farmers with technology built for their language and literacy, GramSetu AI builds a prosperous, self-reliant agricultural future.",
        "kn": "ಗ್ರಾಮಸೇತು AI ಧ್ವನಿ ಬುದ್ಧಿವಂತಿಕೆ, ಸರ್ಕಾರಿ ಸಬ್ಸಿಡಿಗಳು, ಶೈತ್ಯಾಗಾರ, ಸಾರಿಗೆ ಮತ್ತು ಸುರಕ್ಷಿತ ಡಿಜಿಟಲ್ ಒಪ್ಪಂದಗಳನ್ನು ಒಂದೇ ವೇದಿಕೆಯಲ್ಲಿ ಒಗ್ಗೂಡಿಸುತ್ತದೆ. ರೈತರ ಭಾಷೆ ಮತ್ತು ಅಗತ್ಯಗಳಿಗೆ ತಕ್ಕಂತೆ ರೂಪಿಸಲಾದ ಈ ತಂತ್ರಜ್ಞಾನ ರೈತರ ಬದುಕನ್ನು ಸಮೃದ್ಧಗೊಳಿಸುತ್ತದೆ.",
        "hi": "ग्रामसेतु AI वॉइस तकनीक, सरकारी योजनाओं, कोल्ड स्टोरेज, ट्रांसपोर्ट और सुरक्षित डिजिटल व्यापार को एक साथ जोड़ता है। किसानों की अपनी भाषा में काम करने वाला यह प्लेटफॉर्म हर छोटे किसान को आत्मनिर्भर और समृद्ध बनाता है।"
    }
]

LANG_CONFIG = {
    "en": {"voice": "en-IN-PrabhatNeural", "tag": "en-IN", "name": "English"},
    "kn": {"voice": "kn-IN-GaganNeural", "tag": "kn-IN", "name": "Kannada"},
    "hi": {"voice": "hi-IN-MadhurNeural", "tag": "hi-IN", "name": "Hindi"}
}

def get_audio_duration(file_path):
    cmd = [FFMPEG, "-i", file_path]
    res = subprocess.run(cmd, stderr=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    for line in res.stderr.splitlines():
        if "Duration:" in line:
            # Line format: Duration: 00:00:14.23, start: ...
            parts = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = parts.split(":")
            return float(h) * 3600 + float(m) * 60 + float(s)
    return 10.0

def format_vtt_time(seconds):
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = seconds % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}"

async def generate_speech_for_lang(lang_key, temp_dir):
    cfg = LANG_CONFIG[lang_key]
    voice = cfg["voice"]
    print(f"\n--- Generating neural audio for {cfg['name']} ({voice}) ---")

    chapter_data = []
    
    for ch in CHAPTERS:
        text = ch[lang_key]
        ch_id = ch["id"]
        out_mp3 = os.path.join(temp_dir, f"{lang_key}_ch{ch_id:02d}.mp3")
        
        # Rate slightly moderate for clear farmer comprehension
        comm = edge_tts.Communicate(text, voice, rate="+2%")
        await comm.save(out_mp3)
        
        dur = get_audio_duration(out_mp3)
        print(f"  Ch {ch_id:02d} ({ch['title']}): {dur:.2f}s")
        chapter_data.append({
            "id": ch_id,
            "title": ch["title"],
            "route": ch["route"],
            "text": text,
            "audio_file": out_mp3,
            "duration": dur
        })
    return chapter_data

def build_vtt_and_concat(lang_key, chapter_data, out_dir, temp_dir):
    vtt_lines = ["WEBVTT", ""]
    current_time = 3.5  # 3.5s for professional intro title card
    manifest_entries = []
    
    # 1. Intro silence of 3.5s
    intro_silence = os.path.join(temp_dir, f"silence_intro_{lang_key}.mp3")
    subprocess.run([
        FFMPEG, "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
        "-t", "3.5", "-q:a", "9", "-acodec", "libmp3lame", intro_silence
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    # 0.8s silence pad between chapters
    pad_file = os.path.join(temp_dir, f"silence_pad_{lang_key}.mp3")
    subprocess.run([
        FFMPEG, "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
        "-t", "0.8", "-q:a", "9", "-acodec", "libmp3lame", pad_file
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    concat_files = [intro_silence]
    
    for ch in chapter_data:
        start_time = current_time
        end_time = start_time + ch["duration"]
        
        vtt_lines.append(f"{ch['id']}")
        vtt_lines.append(f"{format_vtt_time(start_time)} --> {format_vtt_time(end_time)}")
        vtt_lines.append(f"[{ch['title']}] {ch['text']}")
        vtt_lines.append("")
        
        manifest_entries.append({
            "id": ch["id"],
            "title": ch["title"],
            "route": ch["route"],
            "start_time": start_time,
            "end_time": end_time,
            "duration": ch["duration"]
        })
        
        concat_files.append(ch["audio_file"])
        concat_files.append(pad_file)
        current_time = end_time + 0.8

    # Add 3.5s outro silence
    outro_silence = os.path.join(temp_dir, f"silence_outro_{lang_key}.mp3")
    subprocess.run([
        FFMPEG, "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
        "-t", "3.5", "-q:a", "9", "-acodec", "libmp3lame", outro_silence
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    concat_files.append(outro_silence)
    total_audio_duration = current_time + 3.5

    # Write VTT file
    vtt_path = os.path.join(out_dir, f"gramsetu_{LANG_CONFIG[lang_key]['name'].lower()}.vtt")
    with open(vtt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(vtt_lines))
    print(f"  Saved VTT subtitle: {vtt_path}")

    # Concat all audio clips using concat demuxer
    list_path = os.path.join(temp_dir, f"concat_list_{lang_key}.txt")
    with open(list_path, "w", encoding="utf-8") as f:
        for c in concat_files:
            # Escape backslashes for ffmpeg concat demuxer
            clean_path = c.replace("\\", "/")
            f.write(f"file '{clean_path}'\n")

    master_audio = os.path.join(out_dir, f"audio_{LANG_CONFIG[lang_key]['name'].lower()}.mp3")
    cmd = [
        FFMPEG, "-y", "-f", "concat", "-safe", "0",
        "-i", list_path, "-acodec", "libmp3lame", "-b:a", "192k", master_audio
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    verified_dur = get_audio_duration(master_audio)
    print(f"  Master audio generated: {master_audio} (Duration: {verified_dur:.2f}s)")
    
    return {
        "lang": lang_key,
        "name": LANG_CONFIG[lang_key]["name"],
        "master_audio": master_audio,
        "vtt_file": vtt_path,
        "total_duration": verified_dur,
        "chapters": manifest_entries
    }

async def main():
    temp_dir = r"d:\TUMKUR HACKATHON\Gramsetu-main\temp_tutorial"
    out_dir = r"d:\TUMKUR HACKATHON\Gramsetu-main\public\tutorials"
    os.makedirs(temp_dir, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)
    
    manifest = {}
    for lk in ["en", "kn", "hi"]:
        data = await generate_speech_for_lang(lk, temp_dir)
        info = build_vtt_and_concat(lk, data, out_dir, temp_dir)
        manifest[lk] = info
        
    manifest_path = os.path.join(out_dir, "tutorial_manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
    print(f"\nManifest successfully written to {manifest_path}!")

if __name__ == "__main__":
    asyncio.run(main())
