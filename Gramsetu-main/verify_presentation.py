import pptx
from pptx import Presentation

prs = Presentation('GRAM_SETU_AI_UPDATED_MAJOR_PROJECT_PRESENTATION.pptx')
print(f"Total slides: {len(prs.slides)}")

drishti_found = []
bhavishya_vani_found = []
harvest_rescue_found = []

for idx, slide in enumerate(prs.slides):
    slide_text = ""
    print(f"\n--- SLIDE {idx+1} ---")
    for s_idx, shape in enumerate(slide.shapes):
        if shape.has_text_frame:
            for p in shape.text_frame.paragraphs:
                txt = p.text.strip()
                if txt:
                    slide_text += " " + txt
                    if "drishti" in txt.lower():
                        drishti_found.append((idx+1, shape.name, txt))
                    if "bhavishya vani" in txt.lower():
                        bhavishya_vani_found.append((idx+1, shape.name, txt))
                    if "harvest rescue" in txt.lower():
                        harvest_rescue_found.append((idx+1, shape.name, txt))
        elif shape.has_table:
            for row in shape.table.rows:
                for cell in row.cells:
                    txt = cell.text.strip()
                    if txt:
                        slide_text += " " + txt
                        if "drishti" in txt.lower():
                            drishti_found.append((idx+1, shape.name, txt))
                        if "bhavishya vani" in txt.lower():
                            bhavishya_vani_found.append((idx+1, shape.name, txt))
                        if "harvest rescue" in txt.lower():
                            harvest_rescue_found.append((idx+1, shape.name, txt))
    print(f"Slide {idx+1} character count: {len(slide_text)}")
    print(f"Slide {idx+1} snippet: {slide_text[:120]}...")

print("\n================ VALIDATION AUDIT ================")
print(f"1. Drishti references: {len(drishti_found)} found -> {drishti_found}")
print(f"2. Bhavishya Vani references: {len(bhavishya_vani_found)} found -> {bhavishya_vani_found}")
print(f"3. Harvest Rescue AI references: {len(harvest_rescue_found)} found across slides: {set(x[0] for x in harvest_rescue_found)}")
print(f"4. Total slides: {len(prs.slides)} (Expected: 12)")
print("==================================================")
