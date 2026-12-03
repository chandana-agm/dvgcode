import pptx
from pptx import Presentation

prs = Presentation('GramSetu-AI Phase 1.pptx')
print(f'Slide dimensions: width={prs.slide_width}, height={prs.slide_height}')
print(f'Total slides: {len(prs.slides)}')

for idx, slide in enumerate(prs.slides):
    print(f'\n==================== SLIDE {idx+1} ====================')
    for s_idx, shape in enumerate(slide.shapes):
        print(f'--- Shape {s_idx}: name="{shape.name}", type={shape.shape_type}, left={shape.left}, top={shape.top}, width={shape.width}, height={shape.height} ---')
        if shape.has_text_frame:
            for p_idx, p in enumerate(shape.text_frame.paragraphs):
                runs_info = []
                for r in p.runs:
                    font_size = r.font.size.pt if r.font.size else 'None'
                    font_name = r.font.name or 'None'
                    runs_info.append(f'{r.text!r}({font_name},{font_size}pt,b={r.font.bold})')
                print(f'  P{p_idx} (align={p.alignment}): text="{p.text}"')
                if runs_info:
                    print(f'     Runs: {" ".join(runs_info)}')
        elif shape.has_table:
            table = shape.table
            print(f'  TABLE ({len(table.rows)} rows x {len(table.columns)} cols):')
            for r_idx, row in enumerate(table.rows):
                row_str = ' | '.join(cell.text.strip().replace('\n', ' ') for cell in row.cells)
                print(f'    Row {r_idx}: {row_str}')
        elif shape.shape_type == pptx.enum.shapes.MSO_SHAPE_TYPE.PICTURE:
            print(f'  PICTURE: image size={len(shape.image.blob)} bytes, ext={shape.image.ext}')
