from pathlib import Path
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


OUTPUT_DIR = Path("uploads/optimized_resumes")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def set_cell_border(cell, **kwargs):
    """
    Set table cell borders.
    """

    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()

    tcBorders = tcPr.first_child_found_in("w:tcBorders")

    if tcBorders is None:
        tcBorders = OxmlElement("w:tcBorders")
        tcPr.append(tcBorders)

    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        if edge in kwargs:

            edge_data = kwargs.get(edge)

            tag = "w:{}".format(edge)

            element = tcBorders.find(qn(tag))

            if element is None:
                element = OxmlElement(tag)
                tcBorders.append(element)

            for key in ["val", "sz", "space", "color"]:
                if key in edge_data:
                    element.set(
                        qn("w:{}".format(key)),
                        str(edge_data[key])
                    )


def add_section_heading(document, title):
    """
    Add ATS-friendly section heading.
    """

    paragraph = document.add_paragraph()

    paragraph.paragraph_format.space_before = Pt(8)
    paragraph.paragraph_format.space_after = Pt(3)

    run = paragraph.add_run(title.upper())

    run.bold = True
    run.font.size = Pt(11)

    return paragraph


def add_bullet(document, text):
    """
    Add a resume bullet.
    """

    paragraph = document.add_paragraph(style="List Bullet")

    paragraph.paragraph_format.space_after = Pt(1)
    paragraph.paragraph_format.left_indent = Inches(0.2)

    run = paragraph.add_run(str(text))
    run.font.size = Pt(9.5)

    return paragraph


def add_simple_text(document, text, bold=False):
    """
    Add normal resume text.
    """

    paragraph = document.add_paragraph()

    paragraph.paragraph_format.space_after = Pt(2)

    run = paragraph.add_run(str(text))
    run.bold = bold
    run.font.size = Pt(9.5)

    return paragraph


def generate_optimized_resume_docx(
    optimized_data: dict,
    output_filename: str,
) -> str:

    document = Document()

    # --------------------------------------------------
    # PAGE SETUP
    # --------------------------------------------------

    section = document.sections[0]

    section.top_margin = Inches(0.45)
    section.bottom_margin = Inches(0.45)
    section.left_margin = Inches(0.55)
    section.right_margin = Inches(0.55)

    # --------------------------------------------------
    # DEFAULT FONT
    # --------------------------------------------------

    styles = document.styles

    normal_style = styles["Normal"]

    normal_style.font.name = "Arial"
    normal_style.font.size = Pt(9.5)

    # --------------------------------------------------
    # NAME
    # --------------------------------------------------

    name = optimized_data.get("name", "")

    if not name:
        name = "Candidate"

    paragraph = document.add_paragraph()

    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER

    paragraph.paragraph_format.space_after = Pt(2)

    run = paragraph.add_run(name)

    run.bold = True
    run.font.name = "Arial"
    run.font.size = Pt(16)

    # --------------------------------------------------
    # CONTACT INFORMATION
    # --------------------------------------------------

    contact_items = []

    email = optimized_data.get("email")

    phone = optimized_data.get("phone")

    location = optimized_data.get("location")

    linkedin = optimized_data.get("linkedin")

    github = optimized_data.get("github")

    if email:
        contact_items.append(str(email))

    if phone:
        contact_items.append(str(phone))

    if location:
        contact_items.append(str(location))

    if linkedin:
        contact_items.append(str(linkedin))

    if github:
        contact_items.append(str(github))

    if contact_items:

        paragraph = document.add_paragraph()

        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER

        paragraph.paragraph_format.space_after = Pt(5)

        run = paragraph.add_run(
            " | ".join(contact_items)
        )

        run.font.size = Pt(8.5)

    # --------------------------------------------------
    # PROFESSIONAL SUMMARY
    # --------------------------------------------------

    summary = optimized_data.get(
        "professional_summary",
        ""
    )

    if summary:

        add_section_heading(
            document,
            "Professional Summary"
        )

        add_simple_text(
            document,
            summary
        )

    # --------------------------------------------------
    # SKILLS
    # --------------------------------------------------

    skills = optimized_data.get(
        "skills",
        []
    )

    if skills:

        add_section_heading(
            document,
            "Technical Skills"
        )

        skills_text = ", ".join(
            str(skill)
            for skill in skills
        )

        add_simple_text(
            document,
            skills_text
        )

    # --------------------------------------------------
    # EXPERIENCE
    # --------------------------------------------------

    experience = optimized_data.get(
        "experience",
        []
    )

    if experience:

        add_section_heading(
            document,
            "Professional Experience"
        )

        for item in experience:

            role = item.get("role", "")

            company = item.get("company", "")

            duration = item.get("duration", "")

            paragraph = document.add_paragraph()

            paragraph.paragraph_format.space_after = Pt(1)

            if role:

                run = paragraph.add_run(
                    str(role)
                )

                run.bold = True
                run.font.size = Pt(10)

            if company:

                run = paragraph.add_run(
                    f" — {company}"
                )

                run.font.size = Pt(10)

            if duration:

                run = paragraph.add_run(
                    f" | {duration}"
                )

                run.italic = True
                run.font.size = Pt(9)

            descriptions = item.get(
                "description",
                []
            )

            if isinstance(
                descriptions,
                str
            ):
                descriptions = [
                    descriptions
                ]

            for description in descriptions:

                add_bullet(
                    document,
                    description
                )

    # --------------------------------------------------
    # PROJECTS
    # --------------------------------------------------

    projects = optimized_data.get(
        "projects",
        []
    )

    if projects:

        add_section_heading(
            document,
            "Projects"
        )

        for project in projects:

            project_name = project.get(
                "name",
                ""
            )

            details = project.get(
                "details",
                ""
            )

            paragraph = document.add_paragraph()

            paragraph.paragraph_format.space_after = Pt(1)

            run = paragraph.add_run(
                str(project_name)
            )

            run.bold = True
            run.font.size = Pt(10)

            if details:

                paragraph = document.add_paragraph()

                paragraph.paragraph_format.space_after = Pt(1)

                run = paragraph.add_run(
                    str(details)
                )

                run.font.size = Pt(9.5)

            achievements = project.get(
                "achievements",
                []
            )

            if isinstance(
                achievements,
                str
            ):
                achievements = [
                    achievements
                ]

            for achievement in achievements:

                add_bullet(
                    document,
                    achievement
                )

    # --------------------------------------------------
    # EDUCATION
    # --------------------------------------------------

    education = optimized_data.get(
        "education",
        []
    )

    if education:

        add_section_heading(
            document,
            "Education"
        )

        for item in education:

            degree = item.get(
                "degree",
                ""
            )

            institution = item.get(
                "institution",
                ""
            )

            duration = item.get(
                "duration",
                ""
            )

            gpa = item.get(
                "gpa",
                ""
            )

            paragraph = document.add_paragraph()

            paragraph.paragraph_format.space_after = Pt(1)

            if degree:

                run = paragraph.add_run(
                    str(degree)
                )

                run.bold = True
                run.font.size = Pt(10)

            if institution:

                run = paragraph.add_run(
                    f" — {institution}"
                )

                run.font.size = Pt(9.5)

            if duration:

                run = paragraph.add_run(
                    f" | {duration}"
                )

                run.italic = True
                run.font.size = Pt(9)

            if gpa:

                paragraph = document.add_paragraph()

                paragraph.paragraph_format.space_after = Pt(1)

                run = paragraph.add_run(
                    f"CGPA/GPA: {gpa}"
                )

                run.font.size = Pt(9.5)

    # --------------------------------------------------
    # CERTIFICATIONS
    # --------------------------------------------------

    certifications = optimized_data.get(
        "certifications",
        []
    )

    if certifications:

        add_section_heading(
            document,
            "Certifications"
        )

        for certification in certifications:

            add_bullet(
                document,
                certification
            )

    # --------------------------------------------------
    # SAVE
    # --------------------------------------------------

    output_path = OUTPUT_DIR / output_filename

    document.save(output_path)

    return str(output_path)