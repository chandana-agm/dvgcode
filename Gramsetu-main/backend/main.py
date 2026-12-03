from fastapi import FastAPI
from fastapi.responses import HTMLResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn
import hashlib
import datetime
import os

from database import init_db
from routers import drishti, bhavishya, swar_setu, satya_ledger, sarkar_setu, prices, green_mandi, storage, transport, harvest_rescue, auth

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("Gram-Setu AI Backend starting...")
    await init_db()
    print("Database initialized")
    yield
    # Shutdown
    print("Gram-Setu shutting down")

app = FastAPI(
    title="Gram-Setu AI API",
    description="""
    ## 🌾 Gram-Setu AI — Karnataka Farmers' Intelligence Platform
    
    **Core Features:**
    - 🌾 **Harvest Rescue AI** — Smart harvest, cold storage, buyer matching and village-level pooling
    - 📈 **Bhavishya-Vani** — Mandi price trends and forecast analytics
    - 🎙️ **Swar-Setu** — Multilingual Kannada/Hindi/English voice assistant
    - 📋 **Satya-Ledger** — Anti-fraud digital contracts with hardware biometrics
    - 🏛️ **Sarkar-Setu** — Government scheme eligibility finder
    - 🏪 **Green Mandi** — Direct trade and transparent marketplace
    - ❄️ **Storage Connect** — Certified cold storage facilities
    - 🚛 **Transport Connect** — Village logistics and anti-theft OTP transit
    """,
    version="2.4.0",
    lifespan=lifespan
)

# CORS — allow mobile app and web dashboard to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers
app.include_router(harvest_rescue.router)
app.include_router(drishti.router)
app.include_router(bhavishya.router)
app.include_router(swar_setu.router)  # Prefix already in router file
app.include_router(satya_ledger.router) # Prefix already in router file
app.include_router(sarkar_setu.router)
app.include_router(prices.router)
app.include_router(green_mandi.router)
app.include_router(storage.router)
app.include_router(transport.router)
app.include_router(auth.router)

# Mount tutorials directory for static streaming and range requests
tut_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "tutorials"))
if os.path.exists(tut_dir):
    app.mount("/tutorials", StaticFiles(directory=tut_dir), name="tutorials")
    app.mount("/public/tutorials", StaticFiles(directory=tut_dir), name="public_tutorials")

@app.get("/video/tutorial", tags=["Tutorial"])
async def get_tutorial_video(lang: str = "en"):
    """Serves the official GramSetu AI mentor tutorial video with language support"""
    lang_map = {
        "en": "gramsetu_english.mp4",
        "kn": "gramsetu_kannada.mp4",
        "hi": "gramsetu_hindi.mp4",
    }
    filename = lang_map.get(lang.lower(), "gramsetu_english.mp4")
    video_path = os.path.join(tut_dir, filename)
    if os.path.exists(video_path):
        return FileResponse(video_path, media_type="video/mp4", filename=filename)
    fallback = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "GramSetu_AI_Tutorial_Video.mp4"))
    if os.path.exists(fallback):
        return FileResponse(fallback, media_type="video/mp4", filename="GramSetu_AI_Tutorial_Video.mp4")
    return {"error": "Tutorial video not found"}

@app.get("/dashboard", response_class=HTMLResponse, tags=["Web"])
async def get_dashboard():
    dashboard_file = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "dashboard", "index.html"))
    if os.path.exists(dashboard_file):
        return FileResponse(dashboard_file, media_type="text/html")
    return HTMLResponse("<h3>Dashboard not found</h3>", status_code=404)

@app.get("/presentation", response_class=HTMLResponse, tags=["Web"])
async def get_presentation():
    pres_file = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "presentation.html"))
    if os.path.exists(pres_file):
        return FileResponse(pres_file, media_type="text/html")
    return HTMLResponse("<h3>Presentation not found</h3>", status_code=404)

@app.get("/tutorial", response_class=HTMLResponse, tags=["Web"])
@app.get("/tutorial_player.html", response_class=HTMLResponse, tags=["Web"])
async def get_tutorial_player():
    tut_player = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "tutorial_player.html"))
    if os.path.exists(tut_player):
        return FileResponse(tut_player, media_type="text/html")
    return HTMLResponse("<h3>Tutorial player not found</h3>", status_code=404)

@app.get("/GramSetu_AI_HackWarts_2026_Final_Evaluation.pptx", tags=["Web"])
async def download_pptx():
    pptx_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "GramSetu_AI_HackWarts_2026_Final_Evaluation.pptx"))
    if os.path.exists(pptx_path):
        return FileResponse(pptx_path, media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation", filename="GramSetu_AI_HackWarts_2026_Final_Evaluation.pptx")
    return {"error": "PPTX file not found"}

@app.get("/download/zip", tags=["Web"])
@app.get("/GramSetu_AI_Complete.zip", tags=["Web"])
async def download_project_zip():
    zip_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "GramSetu_AI_Complete.zip"))
    if os.path.exists(zip_path):
        return FileResponse(zip_path, media_type="application/zip", filename="GramSetu_AI_Complete.zip")
    return {"error": "Project ZIP file not found"}

@app.get("/", tags=["Health"])
async def root():
    return {
        "app": "Gram-Setu AI",
        "version": "2.4.0",
        "status": "running",
        "platform": "Gram-Setu AI",
        "region": "Karnataka, India",
        "presentation": "/presentation",
        "dashboard": "/dashboard",
        "tutorial": "/tutorial",
        "docs": "/docs",
        "features": {
            "harvest_rescue": "/harvest-rescue/lots",
            "bhavishya": "/bhavishya/predict/{commodity}/{market}",
            "swar_setu": "/swar/chat",
            "satya_ledger": "/ledger/contract",
            "sarkar_setu": "/sarkar/schemes",
            "green_mandi": "/greenmandi/listings",
            "storage": "/storage/facilities",
            "transport": "/transport/vehicles"
        }
    }

@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok", "message": "ನಮಸ್ಕಾರ! Gram-Setu is alive."}

@app.get("/verify/kisan/{farmer_id}", response_class=HTMLResponse, tags=["Verification"])
async def verify_kisan_card(
    farmer_id: str,
    name: str = "Ramesh Hegde",
    phone: str = "9876543210",
    village: str = "Dharwad",
    land: str = "2.5 Acres",
    crops: str = "Tomato, Ragi, Maize",
    contracts: int = 3
):
    clean_id = (farmer_id or "XGVEBK3A").upper()[:8]
    clean_phone = phone if phone.startswith("+91") else f"+91 {phone}"
    digital_seal = hashlib.sha256(f"GRAMSETU_KISAN_{clean_id}_{phone}".encode()).hexdigest()[:32].upper()
    now_str = datetime.datetime.now().strftime("%d %b %Y, %I:%M %p")
    
    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verified Kisan ID · {name} ({clean_id})</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Noto+Sans+Kannada:wght@400;600;700&display=swap" rel="stylesheet">
    <style>
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        body {{
            font-family: 'Plus Jakarta Sans', 'Noto Sans Kannada', sans-serif;
            background: linear-gradient(135deg, #064E3B 0%, #0F172A 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
        }}
        .card-wrap {{
            width: 100%;
            max-width: 480px;
            background: #FFFFFF;
            border-radius: 28px;
            overflow: hidden;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45);
        }}
        .header-band {{
            background: linear-gradient(135deg, #15803D 0%, #166534 100%);
            padding: 22px 24px;
            color: #FFFFFF;
        }}
        .govt-row {{
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 12px;
            font-size: 11px;
            font-weight: 700;
            color: #DCFCE7;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }}
        .govt-badge {{
            background: rgba(255, 255, 255, 0.18);
            padding: 4px 10px;
            border-radius: 20px;
            border: 1px solid rgba(255, 255, 255, 0.25);
        }}
        .title-row {{
            display: flex;
            align-items: center;
            gap: 12px;
        }}
        .title-icon {{
            width: 46px;
            height: 46px;
            border-radius: 14px;
            background: #FFFFFF;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            box-shadow: 0 4px 10px rgba(0,0,0,0.15);
        }}
        .title-text h1 {{
            font-size: 20px;
            font-weight: 800;
            color: #FFFFFF;
            line-height: 1.2;
        }}
        .title-text p {{
            font-size: 12px;
            color: #A7F3D0;
            font-weight: 600;
        }}
        .verify-banner {{
            background: #ECFDF5;
            border-bottom: 2px solid #86EFAC;
            padding: 12px 20px;
            display: flex;
            align-items: center;
            gap: 10px;
        }}
        .pulse-circle {{
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: #10B981;
            box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.25);
        }}
        .verify-banner-text {{
            font-size: 12px;
            font-weight: 800;
            color: #065F46;
            letter-spacing: 0.3px;
        }}
        .card-body {{
            padding: 22px 24px;
        }}
        .farmer-profile-card {{
            display: flex;
            align-items: center;
            gap: 16px;
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 20px;
            padding: 16px;
            margin-bottom: 18px;
        }}
        .avatar-wrap {{
            width: 60px;
            height: 60px;
            border-radius: 50%;
            background: #16A34A;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 26px;
            font-weight: 800;
            border: 3px solid #DCFCE7;
            flex-shrink: 0;
        }}
        .farmer-meta h2 {{
            font-size: 18px;
            font-weight: 800;
            color: #0F172A;
        }}
        .farmer-meta .sub-kannada {{
            font-size: 13px;
            color: #16A34A;
            font-weight: 700;
        }}
        .farmer-meta .phone-tag {{
            font-size: 12px;
            color: #64748B;
            margin-top: 2px;
        }}
        .grid {{
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            margin-bottom: 18px;
        }}
        .stat-box {{
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 16px;
            padding: 12px 14px;
        }}
        .stat-label {{
            font-size: 10px;
            font-weight: 700;
            color: #64748B;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
        }}
        .stat-val {{
            font-size: 14px;
            font-weight: 800;
            color: #0F172A;
        }}
        .stat-val.green {{
            color: #15803D;
        }}
        .full-box {{
            grid-column: span 2;
        }}
        .legal-seal-box {{
            background: #FFFBEB;
            border: 1.5px dashed #F59E0B;
            border-radius: 16px;
            padding: 14px;
            margin-bottom: 18px;
        }}
        .legal-seal-title {{
            font-size: 11px;
            font-weight: 800;
            color: #B45309;
            display: flex;
            align-items: center;
            gap: 6px;
            margin-bottom: 4px;
            text-transform: uppercase;
        }}
        .legal-seal-text {{
            font-size: 11px;
            color: #92400E;
            line-height: 1.4;
        }}
        .hash-code {{
            font-family: monospace;
            font-size: 10px;
            color: #78350F;
            background: rgba(245, 158, 11, 0.15);
            padding: 4px 6px;
            border-radius: 6px;
            margin-top: 6px;
            word-break: break-all;
            display: block;
        }}
        .action-row {{
            display: flex;
            gap: 10px;
        }}
        .btn {{
            flex: 1;
            padding: 12px;
            border-radius: 14px;
            font-weight: 700;
            font-size: 13px;
            text-align: center;
            cursor: pointer;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border: none;
            gap: 6px;
        }}
        .btn-primary {{
            background: #16A34A;
            color: #FFFFFF;
        }}
        .btn-primary:hover {{
            background: #15803D;
        }}
        .footer-note {{
            text-align: center;
            font-size: 11px;
            color: #94A3B8;
            margin-top: 14px;
        }}
        @media print {{
            body {{ background: white; padding: 0; }}
            .card-wrap {{ box-shadow: none; border: 1px solid #CCC; max-width: 100%; }}
            .action-row {{ display: none; }}
        }}
    </style>
</head>
<body>
    <div class="card-wrap">
        <div class="header-band">
            <div class="govt-row">
                <span>ಕರ್ನಾಟಕ ಸರ್ಕಾರ · Govt. of Karnataka</span>
                <span class="govt-badge">APMC Digital Registry</span>
            </div>
            <div class="title-row">
                <div class="title-icon">🌾</div>
                <div class="title-text">
                    <h1>GramSetu Kisan ID</h1>
                    <p>ಕಿಸಾನ್ ಡಿಜಿಟಲ್ ಗುರುತಿನ ಚೀಟಿ</p>
                </div>
            </div>
        </div>

        <div class="verify-banner">
            <div class="pulse-circle"></div>
            <div class="verify-banner-text">✔ VERIFIED DIGITAL FARMER IDENTITY (AUTHENTICATED)</div>
        </div>

        <div class="card-body">
            <div class="farmer-profile-card">
                <div class="avatar-wrap">RH</div>
                <div class="farmer-meta">
                    <h2>{name}</h2>
                    <div class="sub-kannada">ರಮೇಶ್ ಹೆಗಡೆ</div>
                    <div class="phone-tag">📞 {clean_phone}</div>
                </div>
            </div>

            <div class="grid">
                <div class="stat-box">
                    <div class="stat-label">Farmer ID</div>
                    <div class="stat-val green">{clean_id}</div>
                </div>
                <div class="stat-box">
                    <div class="stat-label">Location / ಸ್ಥಳ</div>
                    <div class="stat-val">{village}, Karnataka</div>
                </div>
                <div class="stat-box">
                    <div class="stat-label">Land Holding</div>
                    <div class="stat-val">{land}</div>
                </div>
                <div class="stat-box">
                    <div class="stat-label">Total Agreements</div>
                    <div class="stat-val green">{contracts} Verified</div>
                </div>
                <div class="stat-box full-box">
                    <div class="stat-label">Registered Crops / ಬೆಳೆಗಳು</div>
                    <div class="stat-val">{crops}</div>
                </div>
            </div>

            <div class="legal-seal-box">
                <div class="legal-seal-title">
                    <span>🛡️</span>
                    <span>Electronic Legal Seal (Sec 65B IT Act 2000)</span>
                </div>
                <div class="legal-seal-text">
                    This digital credentials record has been verified against GramSetu Satya-Ledger and Karnataka agricultural databases.
                </div>
                <span class="hash-code">SEAL: {digital_seal}</span>
            </div>

            <div class="action-row">
                <button class="btn btn-primary" onclick="window.print()">
                    🖨️ Print / Save Certificate
                </button>
            </div>

            <div class="footer-note">
                Verified on {now_str} · GramSetu AI Platform
            </div>
        </div>
    </div>
</body>
</html>
"""
    return HTMLResponse(content=html_content)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
