import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches

os.makedirs('PPT_DIAGRAMS', exist_ok=True)
os.environ['MPLCONFIGDIR'] = os.path.abspath('PPT_DIAGRAMS/.mplcache')

# 1. Architecture Diagram
fig, ax = plt.subplots(figsize=(10, 7), dpi=300)
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

# Title
ax.text(50, 96, "GRAM-SETU AI: Four-Tier System Architecture", ha='center', va='center',
        fontsize=15, fontweight='bold', color='#1B5E20', fontfamily='serif')

# Colors
card_bg = '#E8F5E9'
card_border = '#2E7D32'
tier_header_bg = '#2E7D32'

def draw_tier(y_bottom, height, tier_num, tier_title, items, sub_notes=""):
    # Main box
    rect = patches.FancyBboxPatch((5, y_bottom), 90, height, boxstyle="round,pad=0.5",
                                  facecolor=card_bg, edgecolor=card_border, linewidth=1.5)
    ax.add_patch(rect)
    # Header badge
    badge = patches.FancyBboxPatch((7, y_bottom + height - 5.5), 86, 5, boxstyle="round,pad=0.2",
                                   facecolor=tier_header_bg, edgecolor=tier_header_bg, linewidth=1)
    ax.add_patch(badge)
    ax.text(50, y_bottom + height - 3, f"TIER {tier_num}: {tier_title.upper()}",
            ha='center', va='center', fontsize=10, fontweight='bold', color='white', fontfamily='serif')
    
    # Items
    ax.text(50, y_bottom + (height/2) - 1.5, items, ha='center', va='center',
            fontsize=9.5, color='#1A237E', fontfamily='sans-serif', fontweight='bold', wrap=True)
    if sub_notes:
        ax.text(50, y_bottom + 2.5, sub_notes, ha='center', va='center',
                fontsize=8, color='#37474F', fontfamily='sans-serif', style='italic')

# Tier 1
draw_tier(73, 19, "1", "Presentation Layer (Mobile Client)",
          "React Native / Expo Framework  *  TypeScript  *  Farmer Mobile UI\nRole-Based Dashboards: Farmer  |  Buyer  |  Transporter  |  Storage Operator",
          "Features: Harvest Rescue UI  *  Bhavishya Setu  *  Swar Setu Voice  *  Green Mandi  *  Satya Ledger")

# Arrow 1->2
ax.annotate('', xy=(50, 72.8), xytext=(50, 70),
            arrowprops=dict(arrowstyle="<->", color="#2E7D32", lw=2))
ax.text(51, 71.4, "REST APIs / JSON over HTTPS", fontsize=7.5, color='#2E7D32', fontweight='bold')

# Tier 2
draw_tier(51, 19, "2", "Application & Service Layer",
          "Python FastAPI ASGI Engine  *  Uvicorn Server  *  Pydantic Schema Validation",
          "Modular Routers: /harvest-rescue  *  /bhavishya  *  /swar-setu  *  /satya-ledger  *  /green-mandi  *  /transport")

# Arrow 2->3
ax.annotate('', xy=(50, 50.8), xytext=(50, 48),
            arrowprops=dict(arrowstyle="<->", color="#2E7D32", lw=2))

# Tier 3
draw_tier(29, 19, "3", "Intelligence & Analytics Layer",
          "Bhavishya Setu: Holt-Winters Price Forecasting (R² = 0.942, RMSE = ₹0.62)\nHarvest Rescue AI: Multi-Channel Net-Yield Optimization Matrix",
          "Logistics Pooling: 1,500 kg Vehicle Knapsack Apportionment  *  Swar Setu: Multilingual NLP")

# Arrow 3->4
ax.annotate('', xy=(50, 28.8), xytext=(50, 26),
            arrowprops=dict(arrowstyle="<->", color="#2E7D32", lw=2))

# Tier 4
draw_tier(5, 21, "4", "Data, Security & External Integrations Layer",
          "SQLite Relational Database (ACID, Normalized Schema, Foreign Keys)\nCryptographic Core: SHA-256 Tamper-Evident Signatures  *  120s Biometric Nonce  *  SMS OTP",
          "External Integrations: Karnataka APMC Mandi Data (9,761 records)  *  Open-Meteo Weather API  *  Firebase Auth")

plt.tight_layout()
plt.savefig('PPT_DIAGRAMS/figure_system_architecture.png', bbox_inches='tight', dpi=300)
plt.close()
print("Saved PPT_DIAGRAMS/figure_system_architecture.png")

# 2. Methodology Diagram
fig, ax = plt.subplots(figsize=(10, 7), dpi=300)
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

ax.text(50, 96, "GRAM-SETU AI: Operational Methodology & Harvest Rescue Workflow", ha='center', va='center',
        fontsize=14, fontweight='bold', color='#1B5E20', fontfamily='serif')

# Left Column: General End-to-End Flow
left_box = patches.FancyBboxPatch((4, 6), 44, 86, boxstyle="round,pad=0.5",
                                  facecolor='#F1F8E9', edgecolor='#2E7D32', linewidth=1.5)
ax.add_patch(left_box)
ax.text(26, 89, "General Platform Workflow", ha='center', va='center',
        fontsize=11, fontweight='bold', color='#2E7D32', fontfamily='serif')

steps_left = [
    ("Farmer Authentication", "Mobile Phone OTP / Biometric Access"),
    ("Select Agricultural Module", "Price Intelligence / Storage / Trade"),
    ("Data Input", "Voice Speech / Dynamic Mobile Form"),
    ("FastAPI Processing", "Schema Validation & Security Filter"),
    ("Service Execution", "Database Query / Algorithm Run"),
    ("Actionable Output", "Displayed on Mobile Client / High-Contrast UI")
]

y_pos = 81
for idx, (title, desc) in enumerate(steps_left):
    card = patches.FancyBboxPatch((7, y_pos - 7), 38, 7.5, boxstyle="round,pad=0.3",
                                  facecolor='white', edgecolor='#4CAF50', linewidth=1)
    ax.add_patch(card)
    ax.text(26, y_pos - 2.5, f"{idx+1}. {title}", ha='center', va='center',
            fontsize=8.5, fontweight='bold', color='#1B5E20')
    ax.text(26, y_pos - 5.5, desc, ha='center', va='center',
            fontsize=7.5, color='#555555')
    if idx < len(steps_left) - 1:
        ax.annotate('', xy=(26, y_pos - 7.5), xytext=(26, y_pos - 9.8),
                    arrowprops=dict(arrowstyle="->", color="#2E7D32", lw=1.5))
    y_pos -= 13.5

# Right Column: Harvest Rescue AI Workflow (Highlighted)
right_box = patches.FancyBboxPatch((52, 6), 44, 86, boxstyle="round,pad=0.5",
                                   facecolor='#FFFDE7', edgecolor='#F57F17', linewidth=1.5)
ax.add_patch(right_box)
ax.text(74, 89, "Harvest Rescue AI Decision Workflow", ha='center', va='center',
        fontsize=11, fontweight='bold', color='#E65100', fontfamily='serif')

steps_right = [
    ("Harvest Registration", "Crop Name, Qty (kg), Harvest Date, Quality"),
    ("Mandi Price Intelligence", "Query Bhavishya Setu for 7-15 Day Trends"),
    ("Storage Cost Evaluation", "Cold Storage Rent vs. Degradation Rate"),
    ("Logistics Freight Pooling", "Evaluate Shared Vehicle Capacity (<= 1500 kg)"),
    ("Net Earnings Matrix", "Calculate Net Yield Across 4 Pathways"),
    ("Optimal Farmer Decision", "Empowered Action: Sell / Store / Pool")
]

y_pos = 81
for idx, (title, desc) in enumerate(steps_right):
    card = patches.FancyBboxPatch((55, y_pos - 7), 38, 7.5, boxstyle="round,pad=0.3",
                                  facecolor='white', edgecolor='#FFB300', linewidth=1)
    ax.add_patch(card)
    ax.text(74, y_pos - 2.5, f"{idx+1}. {title}", ha='center', va='center',
            fontsize=8.5, fontweight='bold', color='#BF360C')
    ax.text(74, y_pos - 5.5, desc, ha='center', va='center',
            fontsize=7.5, color='#555555')
    if idx < len(steps_right) - 1:
        ax.annotate('', xy=(74, y_pos - 7.5), xytext=(74, y_pos - 9.8),
                    arrowprops=dict(arrowstyle="->", color="#E65100", lw=1.5))
    y_pos -= 13.5

plt.tight_layout()
plt.savefig('PPT_DIAGRAMS/figure_methodology_flow.png', bbox_inches='tight', dpi=300)
plt.close()
print("Saved PPT_DIAGRAMS/figure_methodology_flow.png")
