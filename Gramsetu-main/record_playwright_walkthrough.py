import os
import sys
import time
import json
import subprocess
from playwright.sync_api import sync_playwright

def smooth_mouse_move(page, start_x, start_y, end_x, end_y, steps=25):
    for i in range(steps + 1):
        x = start_x + (end_x - start_x) * (i / steps)
        y = start_y + (end_y - start_y) * (i / steps)
        page.mouse.move(x, y)
        time.sleep(0.015)

def capture_walkthrough(output_dir, video_name="raw_walkthrough.webm"):
    os.makedirs(output_dir, exist_ok=True)
    temp_rec_dir = os.path.join(output_dir, "temp_rec")
    os.makedirs(temp_rec_dir, exist_ok=True)

    print("Launching Edge via Playwright for 1080p walkthrough recording...")

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        context = browser.new_context(
            viewport={"width": 1920, "height": 1080},
            record_video_dir=temp_rec_dir,
            record_video_size={"width": 1920, "height": 1080}
        )
        page = context.new_page()

        # -------------------------------------------------------------
        # Chapter 1: Welcome to GramSetu AI (Home Dashboard & Weather)
        # -------------------------------------------------------------
        print("Recording Chapter 1: Home Dashboard & Weather...")
        page.goto("http://localhost:8081/", wait_until="load", timeout=12000)
        page.wait_for_timeout(2000)
        
        # Move cursor to language switcher
        smooth_mouse_move(page, 960, 540, 1150, 180, steps=30)
        page.wait_for_timeout(1000)
        
        # Hover over weather card
        smooth_mouse_move(page, 1150, 180, 750, 420, steps=30)
        page.wait_for_timeout(2000)

        # Smooth scroll slightly
        page.evaluate("window.scrollBy({top: 150, behavior: 'smooth'})")
        page.wait_for_timeout(4000)

        # -------------------------------------------------------------
        # Chapter 2: Audio-Visual Walkthrough (Onboarding Modal)
        # -------------------------------------------------------------
        print("Recording Chapter 2: Audio-Visual Walkthrough...")
        page.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")
        page.wait_for_timeout(1000)

        # Click the green Walkthrough Banner
        try:
            walkthrough_btn = page.locator("text=AUDIO-VISUAL WALKTHROUGH").first
            if walkthrough_btn.is_visible():
                box = walkthrough_btn.bounding_box()
                if box:
                    smooth_mouse_move(page, 750, 420, box['x'] + 50, box['y'] + 20, steps=20)
                    walkthrough_btn.click()
                    page.wait_for_timeout(2500)
                    # Interact with modal
                    next_btn = page.locator("text=ಮುಂದೆ").or_(page.locator("text=Next")).first
                    if next_btn.is_visible():
                        next_btn.click()
                        page.wait_for_timeout(2000)
                        next_btn.click()
                        page.wait_for_timeout(2000)
                    # Close modal
                    close_btn = page.locator("text=ಮುಕ್ತಾಯ").or_(page.locator("text=Close")).or_(page.locator("text=ಮುಚ್ಚಿ")).first
                    if close_btn.is_visible():
                        close_btn.click()
                    page.wait_for_timeout(1500)
        except Exception as e:
            print(f"Notice on Ch2 walkthrough: {e}")
            page.wait_for_timeout(4000)

        # -------------------------------------------------------------
        # Chapter 3: Swar Setu (Voice Assistant)
        # -------------------------------------------------------------
        print("Recording Chapter 3: Swar Setu...")
        page.goto("http://localhost:8081/swar", wait_until="load", timeout=12000)
        page.wait_for_timeout(2000)
        
        # Move cursor to microphone
        smooth_mouse_move(page, 500, 300, 960, 680, steps=30)
        page.wait_for_timeout(2000)

        # Click query chip if visible
        try:
            chip = page.locator("text=ಟೊಮೆಟೊ").or_(page.locator("text=Tomato")).first
            if chip.is_visible():
                chip.click()
                page.wait_for_timeout(3500)
        except:
            pass
        page.wait_for_timeout(4000)

        # -------------------------------------------------------------
        # Chapter 4: Sarkar Setu (Government Scheme Assistant)
        # -------------------------------------------------------------
        print("Recording Chapter 4: Sarkar Setu...")
        page.goto("http://localhost:8081/schemes", wait_until="load", timeout=12000)
        page.wait_for_timeout(2500)
        
        # Interact with district / land filter
        page.evaluate("window.scrollBy({top: 300, behavior: 'smooth'})")
        page.wait_for_timeout(2500)
        page.evaluate("window.scrollBy({top: 400, behavior: 'smooth'})")
        page.wait_for_timeout(5000)

        # -------------------------------------------------------------
        # Chapter 5: Drishti AI (Crop Quality Grading)
        # -------------------------------------------------------------
        print("Recording Chapter 5: Drishti AI...")
        page.goto("http://localhost:8081/scan", wait_until="load", timeout=12000)
        page.wait_for_timeout(2500)
        
        # Click view historical scans
        try:
            hist_btn = page.locator("text=View Historical Scans Archive").first
            if hist_btn.is_visible():
                hist_btn.click()
                page.wait_for_timeout(3500)
                # Close history modal
                close_icon = page.locator("text=close").or_(page.locator("Ionicons[name='close']")).first
                if close_icon.is_visible():
                    close_icon.click()
        except:
            pass
        page.wait_for_timeout(4500)

        # -------------------------------------------------------------
        # Chapter 6: Bhavishya Setu (Market Price & 15-Day Forecast)
        # -------------------------------------------------------------
        print("Recording Chapter 6: Bhavishya Setu...")
        page.goto("http://localhost:8081/bhavishya", wait_until="load", timeout=12000)
        page.wait_for_timeout(2500)
        page.evaluate("window.scrollBy({top: 250, behavior: 'smooth'})")
        page.wait_for_timeout(4000)
        page.evaluate("window.scrollBy({top: 300, behavior: 'smooth'})")
        page.wait_for_timeout(4000)

        # -------------------------------------------------------------
        # Chapter 7: Harvest Rescue AI (Smart Decision Engine)
        # -------------------------------------------------------------
        print("Recording Chapter 7: Harvest Rescue AI...")
        page.goto("http://localhost:8081/harvest-rescue", wait_until="load", timeout=12000)
        page.wait_for_timeout(2500)
        
        # Click Decision Engine tab
        try:
            dec_tab = page.locator("text=Decision").or_(page.locator("text=ನಿರ್ಧಾರ")).first
            if dec_tab.is_visible():
                dec_tab.click()
                page.wait_for_timeout(3000)
        except:
            pass
        page.evaluate("window.scrollBy({top: 350, behavior: 'smooth'})")
        page.wait_for_timeout(5000)

        # -------------------------------------------------------------
        # Chapter 8: Storage Connect (Cold Chain & Warehouses)
        # -------------------------------------------------------------
        print("Recording Chapter 8: Storage Connect...")
        page.goto("http://localhost:8081/storage", wait_until="load", timeout=12000)
        page.wait_for_timeout(2500)
        
        # Click a district filter like Hubli or Dharwad
        try:
            hubli_btn = page.locator("text=Hubli").or_(page.locator("text=ಹುಬ್ಬಳ್ಳಿ")).first
            if hubli_btn.is_visible():
                hubli_btn.click()
                page.wait_for_timeout(2500)
        except:
            pass
        page.evaluate("window.scrollBy({top: 350, behavior: 'smooth'})")
        page.wait_for_timeout(5000)

        # -------------------------------------------------------------
        # Chapter 9: Transport Connect (Farm Freight & Pooling)
        # -------------------------------------------------------------
        print("Recording Chapter 9: Transport Connect...")
        page.goto("http://localhost:8081/transport", wait_until="load", timeout=12000)
        page.wait_for_timeout(2500)
        
        # Toggle Village Pooling
        try:
            pool_tab = page.locator("text=Village Pooling").or_(page.locator("text=ಹಂಚಿಕೆ")).first
            if pool_tab.is_visible():
                pool_tab.click()
                page.wait_for_timeout(3000)
        except:
            pass
        page.evaluate("window.scrollBy({top: 300, behavior: 'smooth'})")
        page.wait_for_timeout(4500)

        # -------------------------------------------------------------
        # Chapter 10: Green Mandi (Direct Farmer Trade)
        # -------------------------------------------------------------
        print("Recording Chapter 10: Green Mandi...")
        page.goto("http://localhost:8081/greenmandi", wait_until="load", timeout=12000)
        page.wait_for_timeout(2500)
        page.evaluate("window.scrollBy({top: 350, behavior: 'smooth'})")
        page.wait_for_timeout(5000)

        # -------------------------------------------------------------
        # Chapter 11: Satya Ledger & Kisan Card
        # -------------------------------------------------------------
        print("Recording Chapter 11: Satya Ledger & Kisan Card...")
        page.goto("http://localhost:8081/ledger", wait_until="load", timeout=12000)
        page.wait_for_timeout(3000)
        
        # Switch to Kisan Card
        page.goto("http://localhost:8081/kisan", wait_until="load", timeout=12000)
        page.wait_for_timeout(3000)
        smooth_mouse_move(page, 600, 300, 960, 480, steps=30)
        page.wait_for_timeout(4000)

        # -------------------------------------------------------------
        # Chapter 12: Conclusion (Empowering Karnataka Farmers)
        # -------------------------------------------------------------
        print("Recording Chapter 12: Conclusion...")
        page.goto("http://localhost:8081/", wait_until="load", timeout=12000)
        page.wait_for_timeout(4000)

        # Finish recording
        print("Closing context to save video...")
        page.close()
        context.close()
        browser.close()

    # Find the recorded webm file
    recorded_files = [os.path.join(temp_rec_dir, f) for f in os.listdir(temp_rec_dir) if f.endswith(".webm")]
    if not recorded_files:
        raise RuntimeError("No recorded video found in temp_rec!")
    
    latest_webm = max(recorded_files, key=os.path.getctime)
    final_webm = os.path.join(output_dir, video_name)
    if os.path.exists(final_webm):
        os.remove(final_webm)
    os.rename(latest_webm, final_webm)
    print(f"SUCCESS: Raw video captured at: {final_webm}")
    return final_webm

if __name__ == "__main__":
    out_dir = r"d:\TUMKUR HACKATHON\Gramsetu-main\temp_tutorial"
    capture_walkthrough(out_dir)
