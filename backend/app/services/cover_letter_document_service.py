from pathlib import Path
from textwrap import wrap


# ============================================================
# OUTPUT DIRECTORY
# ============================================================

BASE_DIR = Path(__file__).resolve().parents[2]

OUTPUT_DIR = BASE_DIR / "generated_documents"

OUTPUT_DIR.mkdir(
    parents=True,
    exist_ok=True,
)


# ============================================================
# GENERATE COVER LETTER PDF
# ============================================================

def generate_cover_letter_pdf(
    cover_letter_text: str,
    output_filename: str,
) -> str:
    """
    Generate a simple professional PDF cover letter.

    Returns:
        Absolute path to generated PDF.
    """

    if not cover_letter_text:
        raise ValueError(
            "Cover letter text cannot be empty."
        )

    if not output_filename:
        raise ValueError(
            "Output filename cannot be empty."
        )

    # --------------------------------------------------------
    # Make sure filename is safe
    # --------------------------------------------------------

    output_filename = Path(
        output_filename
    ).name

    if not output_filename.lower().endswith(".pdf"):
        output_filename += ".pdf"

    output_path = OUTPUT_DIR / output_filename

    # --------------------------------------------------------
    # Import ReportLab here
    # --------------------------------------------------------

    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet
        from reportlab.lib.units import mm
        from reportlab.platypus import (
            SimpleDocTemplate,
            Paragraph,
            Spacer,
        )
        from reportlab.lib.enums import TA_LEFT
    except ImportError as exc:
        raise RuntimeError(
            "ReportLab is not installed. "
            "Run: pip install reportlab"
        ) from exc

    # --------------------------------------------------------
    # PDF document
    # --------------------------------------------------------

    document = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        rightMargin=20 * mm,
        leftMargin=20 * mm,
        topMargin=20 * mm,
        bottomMargin=20 * mm,
        title="Cover Letter",
        author="Career Agent",
    )

    # --------------------------------------------------------
    # Styles
    # --------------------------------------------------------

    styles = getSampleStyleSheet()

    body_style = styles["BodyText"]

    body_style.fontName = "Helvetica"
    body_style.fontSize = 10.5
    body_style.leading = 15
    body_style.alignment = TA_LEFT
    body_style.spaceAfter = 8

    # --------------------------------------------------------
    # Build PDF content
    # --------------------------------------------------------

    story = []

    paragraphs = cover_letter_text.split("\n")

    for paragraph in paragraphs:

        paragraph = paragraph.strip()

        if not paragraph:
            story.append(
                Spacer(
                    1,
                    8,
                )
            )
            continue

        # Escape special XML characters
        paragraph = (
            paragraph
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
        )

        story.append(
            Paragraph(
                paragraph,
                body_style,
            )
        )

    # --------------------------------------------------------
    # Generate PDF
    # --------------------------------------------------------

    document.build(story)

    # --------------------------------------------------------
    # Verify generated file
    # --------------------------------------------------------

    if not output_path.exists():
        raise RuntimeError(
            "PDF generation completed but "
            "the PDF file was not created."
        )

    return str(output_path)