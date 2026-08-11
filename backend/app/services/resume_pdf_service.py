from pathlib import Path

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    HRFlowable,
)
from reportlab.lib.units import inch


def generate_optimized_resume_pdf(
    optimized_data: dict,
    output_filename: str,
) -> str:

    output_dir = Path("generated_resumes")
    output_dir.mkdir(parents=True, exist_ok=True)

    output_path = output_dir / output_filename

    document = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        rightMargin=40,
        leftMargin=40,
        topMargin=35,
        bottomMargin=35,
    )

    styles = getSampleStyleSheet()

    name_style = ParagraphStyle(
        "ResumeName",
        parent=styles["Heading1"],
        fontSize=18,
        leading=22,
        alignment=TA_CENTER,
        spaceAfter=8,
    )

    section_style = ParagraphStyle(
        "Section",
        parent=styles["Heading2"],
        fontSize=12,
        leading=15,
        spaceBefore=10,
        spaceAfter=5,
    )

    normal_style = ParagraphStyle(
        "ResumeNormal",
        parent=styles["BodyText"],
        fontSize=9.5,
        leading=13,
        spaceAfter=4,
    )

    bullet_style = ParagraphStyle(
        "ResumeBullet",
        parent=normal_style,
        leftIndent=12,
        firstLineIndent=-7,
        spaceAfter=3,
    )

    story = []

    # --------------------------------------------------
    # PROFESSIONAL SUMMARY
    # --------------------------------------------------

    summary = optimized_data.get("professional_summary", "")

    if summary:
        story.append(
            Paragraph(
                "PROFESSIONAL SUMMARY",
                section_style,
            )
        )

        story.append(
            Paragraph(
                summary,
                normal_style,
            )
        )

    # --------------------------------------------------
    # SKILLS
    # --------------------------------------------------

    skills = optimized_data.get("skills", [])

    if skills:
        story.append(
            Paragraph(
                "TECHNICAL SKILLS",
                section_style,
            )
        )

        story.append(
            Paragraph(
                ", ".join(skills),
                normal_style,
            )
        )

    # --------------------------------------------------
    # EXPERIENCE
    # --------------------------------------------------

    experience = optimized_data.get("experience", [])

    if experience:

        story.append(
            Paragraph(
                "PROFESSIONAL EXPERIENCE",
                section_style,
            )
        )

        for exp in experience:

            role = exp.get("role", "")
            company = exp.get("company", "")
            duration = exp.get("duration", "")

            heading = f"<b>{role}</b> — {company}"

            if duration:
                heading += f" | {duration}"

            story.append(
                Paragraph(
                    heading,
                    normal_style,
                )
            )

            descriptions = exp.get("description", [])

            for description in descriptions:

                story.append(
                    Paragraph(
                        f"• {description}",
                        bullet_style,
                    )
                )

            story.append(Spacer(1, 4))

    # --------------------------------------------------
    # PROJECTS
    # --------------------------------------------------

    projects = optimized_data.get("projects", [])

    if projects:

        story.append(
            Paragraph(
                "PROJECTS",
                section_style,
            )
        )

        for project in projects:

            project_name = project.get("name", "")
            details = project.get("details", "")

            story.append(
                Paragraph(
                    f"<b>{project_name}</b>",
                    normal_style,
                )
            )

            if details:
                story.append(
                    Paragraph(
                        details,
                        normal_style,
                    )
                )

            achievements = project.get("achievements", [])

            for achievement in achievements:

                story.append(
                    Paragraph(
                        f"• {achievement}",
                        bullet_style,
                    )
                )

            story.append(Spacer(1, 4))

    # --------------------------------------------------
    # EDUCATION
    # --------------------------------------------------

    education = optimized_data.get("education", [])

    if education:

        story.append(
            Paragraph(
                "EDUCATION",
                section_style,
            )
        )

        for edu in education:

            degree = edu.get("degree", "")
            institution = edu.get("institution", "")
            duration = edu.get("duration", "")
            gpa = edu.get("gpa", "")

            text = f"<b>{degree}</b>"

            if institution:
                text += f" — {institution}"

            if duration:
                text += f" | {duration}"

            if gpa:
                text += f" | CGPA: {gpa}"

            story.append(
                Paragraph(
                    text,
                    normal_style,
                )
            )

    # --------------------------------------------------
    # CERTIFICATIONS
    # --------------------------------------------------

    certifications = optimized_data.get("certifications", [])

    if certifications:

        story.append(
            Paragraph(
                "CERTIFICATIONS",
                section_style,
            )
        )

        for certification in certifications:

            story.append(
                Paragraph(
                    f"• {certification}",
                    bullet_style,
                )
            )

    # --------------------------------------------------
    # BUILD PDF
    # --------------------------------------------------

    document.build(story)

    return str(output_path)