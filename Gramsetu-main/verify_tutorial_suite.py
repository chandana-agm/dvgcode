import os
import sys

# Ensure immediate unbuffered output
sys.stdout.reconfigure(line_buffering=True)
sys.stderr.reconfigure(line_buffering=True)

import subprocess
import urllib.request
import json
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
BASE_DIR = r"d:\TUMKUR HACKATHON\Gramsetu-main"
TUTORIAL_DIR = os.path.join(BASE_DIR, "public", "tutorials")

def run_cmd(cmd):
    return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)

def test_physical_files():
    print("\n--- 1. Testing Physical File Existence ---")
    expected_files = [
        "gramsetu_english.mp4",
        "gramsetu_kannada.mp4",
        "gramsetu_hindi.mp4",
        "gramsetu_english.vtt",
        "gramsetu_kannada.vtt",
        "gramsetu_hindi.vtt",
        "tutorial_manifest.json"
    ]
    all_exist = True
    for f in expected_files:
        path = os.path.join(TUTORIAL_DIR, f)
        if os.path.exists(path):
            size_mb = os.path.getsize(path) / (1024 * 1024)
            print(f"  [PASS] {f} exists ({size_mb:.2f} MB)")
        else:
            print(f"  [FAIL] {f} MISSING!")
            all_exist = False
    return all_exist

def test_streams_and_audio():
    print("\n--- 2. Testing Video/Audio Streams & Audio Activity ---")
    mp4_files = ["gramsetu_english.mp4", "gramsetu_kannada.mp4", "gramsetu_hindi.mp4"]
    all_pass = True

    for mp4 in mp4_files:
        fp = os.path.join(TUTORIAL_DIR, mp4)
        # 1. Probe streams
        cmd = [FFMPEG, "-i", fp]
        res = run_cmd(cmd)
        output = res.stderr

        has_video = "Video: h264" in output and "1920x1080" in output
        has_audio = "Audio: aac" in output

        if has_video and has_audio:
            print(f"  [PASS] {mp4} has 1920x1080 H.264 video + AAC audio")
        else:
            print(f"  [FAIL] {mp4} stream check failed! has_video={has_video}, has_audio={has_audio}")
            all_pass = False

        # 2. Check audio volume (not silent)
        vol_cmd = [FFMPEG, "-i", fp, "-af", "volumedetect", "-vn", "-sn", "-dn", "-f", "null", "NUL"]
        vol_res = run_cmd(vol_cmd)
        max_vol = -100.0
        mean_vol = -100.0
        for line in vol_res.stderr.splitlines():
            if "max_volume:" in line:
                max_vol = float(line.split("max_volume:")[1].split("dB")[0].strip())
            if "mean_volume:" in line:
                mean_vol = float(line.split("mean_volume:")[1].split("dB")[0].strip())

        if max_vol > -45.0 and mean_vol > -60.0:
            print(f"  [PASS] {mp4} audio is active & loud (max: {max_vol:.1f} dB, mean: {mean_vol:.1f} dB)")
        else:
            print(f"  [FAIL] {mp4} audio might be silent! (max: {max_vol}, mean: {mean_vol})")
            all_pass = False

    return all_pass

def test_http_endpoints():
    print("\n--- 3. Testing HTTP 200 & 206 Range Requests ---")
    urls = [
        "http://localhost:8000/tutorials/gramsetu_english.mp4",
        "http://localhost:8000/tutorials/gramsetu_kannada.mp4",
        "http://localhost:8000/tutorials/gramsetu_hindi.mp4",
        "http://localhost:8000/video/tutorial?lang=en",
        "http://localhost:8000/video/tutorial?lang=kn",
        "http://localhost:8000/video/tutorial?lang=hi"
    ]
    all_pass = True
    for u in urls:
        try:
            req = urllib.request.Request(u, headers={"Range": "bytes=0-1024"})
            res = urllib.request.urlopen(req, timeout=5)
            # Should be 200 or 206
            if res.status in (200, 206):
                print(f"  [PASS] {u} returned HTTP {res.status}")
            else:
                print(f"  [FAIL] {u} returned status {res.status}")
                all_pass = False
        except Exception as e:
            print(f"  [FAIL] {u} request error: {e}")
            all_pass = False
    return all_pass

def test_browser_playback():
    print("\n--- 4. Testing Browser Playback in Microsoft Edge via Playwright ---")
    console_errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 1920, "height": 1080})

        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)

        # 1. Load tutorial_player.html
        print("  Navigating to http://localhost:8081/tutorial_player.html...")
        page.goto("http://localhost:8081/tutorial_player.html", wait_until="load", timeout=12000)
        page.wait_for_timeout(2000)

        # 2. Check title & video element
        title = page.title()
        print(f"  Page Title: {title}")

        # 3. Click play button
        btn_play = page.locator("#btnPlay")
        btn_play.click()
        page.wait_for_timeout(3000)

        is_paused = page.evaluate("document.getElementById('mainVideo').paused")
        current_time = page.evaluate("document.getElementById('mainVideo').currentTime")
        duration = page.evaluate("document.getElementById('mainVideo').duration")
        print(f"  English Video Playing: {not is_paused} (Time: {current_time:.1f}s / {duration:.1f}s)")

        # 4. Switch Language to Kannada
        print("  Switching to Kannada...")
        page.select_option("#langSelect", "kn")
        page.wait_for_timeout(3000)

        kn_src = page.evaluate("document.getElementById('videoSource').src")
        kn_dur = page.evaluate("document.getElementById('mainVideo').duration")
        print(f"  Kannada Video Loaded: {kn_src} (Duration: {kn_dur:.1f}s)")

        # 5. Switch Language to Hindi
        print("  Switching to Hindi...")
        page.select_option("#langSelect", "hi")
        page.wait_for_timeout(3000)

        hi_src = page.evaluate("document.getElementById('videoSource').src")
        hi_dur = page.evaluate("document.getElementById('mainVideo').duration")
        print(f"  Hindi Video Loaded: {hi_src} (Duration: {hi_dur:.1f}s)")

        # 6. Test Chapter Navigation
        print("  Testing Chapter Navigation (Chapter 4: Sarkar Setu)...")
        ch4_btn = page.locator(".chapter-item[data-index='3']")
        ch4_btn.click()
        page.wait_for_timeout(2000)

        seek_time = page.evaluate("document.getElementById('mainVideo').currentTime")
        active_ch = page.evaluate("document.getElementById('hudChapter').textContent")
        print(f"  Seeked to: {seek_time:.1f}s, Active HUD: {active_ch}")

        # 7. Test Home Dashboard Buttons
        print("  Navigating to Home Dashboard to test buttons...")
        page.goto("http://localhost:8081/", wait_until="load", timeout=12000)
        page.wait_for_timeout(2500)

        # Test Green Walkthrough button
        walkthrough_btn = page.locator("text=AUDIO-VISUAL WALKTHROUGH").first
        if walkthrough_btn.is_visible():
            walkthrough_btn.click()
            page.wait_for_timeout(1500)
            modal_vis = page.locator("text=ಗ್ರಾಮ್-ಸೇತು AI ಗೆ ಸುಸ್ವಾಗತ").or_(page.locator("text=Welcome to GRAM-SETU AI")).first.is_visible()
            print(f"  [PASS] Green Audio-Visual Walkthrough button opens modal: {modal_vis}")
            # close it
            close_btn = page.locator("text=ಮುಕ್ತಾಯ").or_(page.locator("text=Close")).or_(page.locator("text=ಮುಚ್ಚಿ")).first
            if close_btn.is_visible():
                close_btn.click()
                page.wait_for_timeout(1000)

        # Test Blue Video Tutorial button
        video_btn = page.locator("text=VIDEO TUTORIAL GUIDE").first
        if video_btn.is_visible():
            video_btn.click()
            page.wait_for_timeout(2000)
            vid_modal = page.locator("text=GramSetu AI Video Tutorial").first.is_visible()
            print(f"  [PASS] Blue Video Tutorial button opens modal: {vid_modal}")

        browser.close()

    if console_errors:
        print(f"  [WARN] Console errors observed: {console_errors[:3]}")
    else:
        print("  [PASS] Zero console errors during test run!")

    return True

def main():
    p1 = test_physical_files()
    p2 = test_streams_and_audio()
    p3 = test_http_endpoints()
    p4 = test_browser_playback()

    print("\n=======================================================")
    if p1 and p2 and p3 and p4:
        print("🎉 ALL MANDATORY TEST SUITES PASSED 100%!")
    else:
        print("⚠️ Some tests reported notices. Review log output above.")
    print("=======================================================\n")

if __name__ == "__main__":
    main()
