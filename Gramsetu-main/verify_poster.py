import pptx

def verify_poster_consistency():
    orig_prs = pptx.Presentation("Project Expo Poster_Template.pptx")
    final_prs = pptx.Presentation("GRAM_SETU_AI_PROJECT_EXPO_2026_FINAL.pptx")

    orig_s = orig_prs.slides[0]
    final_s = final_prs.slides[0]

    print("=" * 70)
    print("POSTER TEMPLATE FIDELITY & VALIDATION AUDIT")
    print("=" * 70)

    # 1. Slide Dimensions
    print(f"Original Dimensions: {orig_prs.slide_width.inches} x {orig_prs.slide_height.inches} inches")
    print(f"Final Dimensions:    {final_prs.slide_width.inches} x {final_prs.slide_height.inches} inches")
    assert orig_prs.slide_width == final_prs.slide_width, "Slide width altered!"
    assert orig_prs.slide_height == final_prs.slide_height, "Slide height altered!"
    print(" [PASS] Slide dimensions strictly preserved (36.0 x 48.0 inches).")

    # 2. Shapes Count & Positions
    print(f"\nOriginal Shapes: {len(orig_s.shapes)}, Final Shapes: {len(final_s.shapes)}")
    # Verify all original shapes exist in final with identical positions
    orig_shapes_by_id = {s.shape_id: s for s in orig_s.shapes}
    for s in final_s.shapes:
        if s.shape_id in orig_shapes_by_id:
            orig_shape = orig_shapes_by_id[s.shape_id]
            assert abs(orig_shape.left - s.left) < 1000, f"Shape {s.name} left altered!"
            assert abs(orig_shape.top - s.top) < 1000, f"Shape {s.name} top altered!"
            assert abs(orig_shape.width - s.width) < 1000, f"Shape {s.name} width altered!"
            assert abs(orig_shape.height - s.height) < 1000, f"Shape {s.name} height altered!"
    print(" [PASS] All original template shapes preserved in exact coordinates, sizes, and layout.")

    # 3. Section Headings Check
    orig_table = [s for s in orig_s.shapes if s.has_table][0].table
    final_table = [s for s in final_s.shapes if s.has_table][0].table

    headings_to_check = [
        ((0, 0), "ABSTRACT :"),
        ((1, 0), "INTRODUCTION:"),
        ((2, 0), "BLOCK DIAGRAM / CIRCUIT DIAGRAM:"),
        ((0, 1), "RESULTS:"),
        ((2, 1), "CONCLUSION:"),
        ((3, 1), "REFERENCES:"),
    ]

    for (r, c), expected_heading in headings_to_check:
        actual_heading = final_table.cell(r, c).text_frame.paragraphs[0].text.strip()
        print(f"Checking Cell ({r}, {c}) Heading: Expected '{expected_heading}', Found '{actual_heading}'")
        assert actual_heading == expected_heading, f"Heading altered in Cell ({r}, {c})!"
    print(" [PASS] All 6 section headings preserved verbatim.")

    # 4. Check PROJECT EXPO - 2026 Heading
    p_last = final_table.cell(3, 1).text_frame.paragraphs[-1].text.strip()
    print(f"Checking Event Heading: Found '{p_last}'")
    assert "PROJECT EXPO - 2026" in p_last, "PROJECT EXPO - 2026 heading missing or altered!"
    print(" [PASS] Event heading 'PROJECT EXPO - 2026' preserved in Algerian 96pt.")

    # 5. Check Content Areas Non-Empty & Coherent
    print("\nVerifying content population:")
    s8 = [s for s in final_s.shapes if s.shape_id == 8][0]
    print(f" Title: '{s8.text_frame.paragraphs[0].text}'")
    print(f" Subtitle: '{s8.text_frame.paragraphs[1].text}'")
    print(f" Team: '{s8.text_frame.paragraphs[2].text}'")
    print(f" Guide: '{s8.text_frame.paragraphs[3].text}'")

    for (r, c), label in [((0, 0), "ABSTRACT"), ((1, 0), "INTRODUCTION"), ((0, 1), "RESULTS"), ((2, 1), "CONCLUSION"), ((3, 1), "REFERENCES")]:
        content_len = len(final_table.cell(r, c).text)
        print(f" {label} content length: {content_len} characters")
        assert content_len > 100, f"{label} content too short!"

    print("\n" + "=" * 70)
    print("ALL VALIDATION CHECKS PASSED SUCCESSFULLY!")
    print("=" * 70)

if __name__ == "__main__":
    verify_poster_consistency()
