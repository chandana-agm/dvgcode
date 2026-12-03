import re
import json
import shutil
import os

PLAYER_PATH = r"d:\TUMKUR HACKATHON\Gramsetu-main\public\tutorials\tutorial_player.html"

with open(PLAYER_PATH, "r", encoding="utf-8") as f:
    html = f.read()

# Replace HTML sidebar chapters
new_sidebar = """      <h3 style="font-size: 14px; margin-bottom: 6px; color: #e2e8f0;">Tutorial Chapters (12 Modules)</h3>

      <div class="chapter-item active" data-index="0">
        <div class="chapter-header">
          <span class="chapter-title">1. Welcome to GramSetu AI</span>
          <span class="chapter-time">00:00</span>
        </div>
        <p class="chapter-desc">Multilingual toggle, weather forecast, and farmer greeting.</p>
      </div>

      <div class="chapter-item" data-index="1">
        <div class="chapter-header">
          <span class="chapter-title">2. Audio-Visual Walkthrough</span>
          <span class="chapter-time">00:20</span>
        </div>
        <p class="chapter-desc">Interactive multimodal 1-minute audio guide for rural farmers.</p>
      </div>

      <div class="chapter-item" data-index="2">
        <div class="chapter-header">
          <span class="chapter-title">3. Swar Setu</span>
          <span class="chapter-time">01:05</span>
        </div>
        <p class="chapter-desc">Conversational AI voice assistant with Kannada speech recognition.</p>
      </div>

      <div class="chapter-item" data-index="3">
        <div class="chapter-header">
          <span class="chapter-title">4. Sarkar Setu</span>
          <span class="chapter-time">01:25</span>
        </div>
        <p class="chapter-desc">6-step personalized subsidy wizard matching government schemes.</p>
      </div>

      <div class="chapter-item" data-index="4">
        <div class="chapter-header">
          <span class="chapter-title">5. Scheme Approval & Documents</span>
          <span class="chapter-time">02:20</span>
        </div>
        <p class="chapter-desc">PM-Kisan and Raitha Siri eligibility results with document checklist.</p>
      </div>

      <div class="chapter-item" data-index="5">
        <div class="chapter-header">
          <span class="chapter-title">6. Harvest Rescue AI</span>
          <span class="chapter-time">03:15</span>
        </div>
        <p class="chapter-desc">Sell now vs cold storage decision engine and village transport pooling.</p>
      </div>

      <div class="chapter-item" data-index="6">
        <div class="chapter-header">
          <span class="chapter-title">7. Bhavishya Setu</span>
          <span class="chapter-time">03:55</span>
        </div>
        <p class="chapter-desc">15-day APMC mandi price forecasting and price curve comparisons.</p>
      </div>

      <div class="chapter-item" data-index="7">
        <div class="chapter-header">
          <span class="chapter-title">8. Storage Connect</span>
          <span class="chapter-time">04:25</span>
        </div>
        <p class="chapter-desc">Accredited cold storages discovery and live MT capacity reservation.</p>
      </div>

      <div class="chapter-item" data-index="8">
        <div class="chapter-header">
          <span class="chapter-title">9. Green Mandi</span>
          <span class="chapter-time">04:50</span>
        </div>
        <p class="chapter-desc">Direct farmer-to-buyer marketplace with zero middleman commission.</p>
      </div>

      <div class="chapter-item" data-index="9">
        <div class="chapter-header">
          <span class="chapter-title">10. Satya Ledger</span>
          <span class="chapter-time">05:00</span>
        </div>
        <p class="chapter-desc">Section 65B compliant SHA-256 tamper-proof voice contracts.</p>
      </div>

      <div class="chapter-item" data-index="10">
        <div class="chapter-header">
          <span class="chapter-title">11. Market Prices</span>
          <span class="chapter-time">05:10</span>
        </div>
        <p class="chapter-desc">Live wholesale APMC mandi benchmark rates with percentage trends.</p>
      </div>

      <div class="chapter-item" data-index="11">
        <div class="chapter-header">
          <span class="chapter-title">12. Kisan Card & Conclusion</span>
          <span class="chapter-time">05:20</span>
        </div>
        <p class="chapter-desc">Government-verified digital Kisan Card with dynamic QR verification.</p>
      </div>"""

# Replace chapters inside <div class="chapters-list" id="chaptersList"> ... <div class="mentor-panel">
sidebar_pattern = r'<div class="chapters-list" id="chaptersList">\s*<h3[\s\S]*?</div>\s*<!-- Mentor Callout Card -->'
replacement_sidebar = f'<div class="chapters-list" id="chaptersList">\n{new_sidebar}\n\n      <!-- Mentor Callout Card -->'
html = re.sub(sidebar_pattern, replacement_sidebar, html)

# Load chapters from manifest
with open(r"d:\TUMKUR HACKATHON\Gramsetu-main\public\tutorials\tutorial_manifest.json", "r", encoding="utf-8") as f:
    manifest = json.load(f)

from generate_user_synced_media import CHAPTERS

chapter_data = {
    "en": [],
    "kn": [],
    "hi": []
}

for ch in CHAPTERS:
    chapter_data["en"].append({
        "id": ch["id"],
        "title": ch["title"],
        "start": ch["start"],
        "end": ch["end"],
        "text": ch["en"],
        "mentor": ch["mentor"]
    })
    chapter_data["kn"].append({
        "id": ch["id"],
        "title": ch["title"],
        "start": ch["start"],
        "end": ch["end"],
        "text": ch["kn"],
        "mentor": ch["mentor"]
    })
    chapter_data["hi"].append({
        "id": ch["id"],
        "title": ch["title"],
        "start": ch["start"],
        "end": ch["end"],
        "text": ch["hi"],
        "mentor": ch["mentor"]
    })

js_chapter_data = "const CHAPTER_DATA = " + json.dumps(chapter_data, indent=6, ensure_ascii=False) + ";"
chapter_data_pattern = r'const CHAPTER_DATA = \{[\s\S]*?\n    \};'
html = re.sub(chapter_data_pattern, js_chapter_data, html)

with open(PLAYER_PATH, "w", encoding="utf-8") as f:
    f.write(html)

print("Updated", PLAYER_PATH)

destinations = [
    r"d:\TUMKUR HACKATHON\Gramsetu-main\mobile\public\tutorial_player.html",
    r"d:\TUMKUR HACKATHON\Gramsetu-main\mobile\public\tutorials\tutorial_player.html"
]

for dst in destinations:
    shutil.copyfile(PLAYER_PATH, dst)
    print("Copied to", dst)

print("All tutorial_player.html files synchronized successfully!")
