from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE

prs = Presentation('GramSetu-AI Phase 1.pptx')

for idx, slide in enumerate(prs.slides):
    print(f"\n=== SLIDE {idx+1} (Layout: {slide.slide_layout.name}) ===")
    for s_idx, shape in enumerate(slide.shapes):
        fill_info = "no_fill"
        if hasattr(shape, "fill"):
            try:
                fill_info = f"type={shape.fill.type}"
                if shape.fill.type == 1: # solid
                    fill_info += f", rgb={shape.fill.fore_color.rgb}"
            except Exception as e:
                fill_info = f"err({e})"
        line_info = "no_line"
        if hasattr(shape, "line"):
            try:
                if shape.line.color and shape.line.color.type == 1:
                    line_info = f"rgb={shape.line.color.rgb}, w={shape.line.width}"
            except Exception as e:
                line_info = f"err({e})"
        print(f"Shape {s_idx}: '{shape.name}', type={shape.shape_type}, pos=({shape.left},{shape.top},{shape.width},{shape.height}), fill={fill_info}, line={line_info}")
        if shape.has_table:
            t = shape.table
            print(f"  Table: {len(t.rows)} rows, {len(t.columns)} cols")
            for r_i, r in enumerate(t.rows):
                for c_i, c in enumerate(r.cells):
                    cell_fill = "none"
                    try:
                        if c.fill.type == 1:
                            cell_fill = f"rgb={c.fill.fore_color.rgb}"
                    except: pass
                    print(f"    Cell({r_i},{c_i}): fill={cell_fill}, text={c.text.strip()[:40]}")
