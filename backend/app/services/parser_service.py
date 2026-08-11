import json

import fitz
from docx import Document
from mistralai.client import Mistral

from app.core.config import settings


def extract_pdf_text(file_path: str) -> str:
    """Extract text from a PDF resume."""

    text = ""

    document = fitz.open(file_path)

    for page in document:
        text += page.get_text()

    document.close()

    return text.strip()


def extract_docx_text(file_path: str) -> str:
    """Extract text from a DOCX resume."""

    document = Document(file_path)

    paragraphs = []

    for paragraph in document.paragraphs:
        if paragraph.text.strip():
            paragraphs.append(
                paragraph.text.strip()
            )

    return "\n".join(paragraphs).strip()


def extract_resume_text(
    file_path: str,
    file_type: str,
) -> str:
    """Extract resume text based on file type."""

    if file_type == ".pdf":
        return extract_pdf_text(file_path)

    elif file_type == ".docx":
        return extract_docx_text(file_path)

    else:
        raise ValueError(
            "Unsupported resume file type."
        )


def parse_resume_with_mistral(
    resume_text: str,
) -> dict:
    """Send extracted resume text to Mistral and return structured JSON."""

    if not settings.mistral_api_key:
        raise ValueError(
            "MISTRAL_API_KEY is not configured."
        )

    client = Mistral(
        api_key=settings.mistral_api_key
    )

    prompt = f"""
You are an expert resume parser.

Extract information from the resume below.

Return ONLY valid JSON.
Do not return markdown.
Do not use ```json.
Do not invent information that is not present in the resume.

Use exactly this structure:

{{
    "name": "",
    "email": "",
    "phone": "",
    "location": "",
    "summary": "",
    "skills": [],
    "education": [],
    "experience": [],
    "projects": [],
    "certifications": []
}}

Rules:

- Use an empty string when information is unavailable.
- Use an empty array when a section is unavailable.
- Preserve the actual information from the resume.
- Do not invent skills, companies, education, projects, or certifications.
- Keep skills as individual strings.
- Keep certifications as individual strings.
- Education should contain useful education details.
- Experience should contain company, role, duration, and description when available.
- Projects should contain project name and useful project details.

Resume:

{resume_text}
"""

    response = client.chat.complete(
        model="mistral-small-latest",
        messages=[
            {
                "role": "user",
                "content": prompt,
            }
        ],
    )

    content = response.choices[0].message.content

    if not content:
        raise ValueError(
            "Mistral returned an empty response."
        )

    content = content.strip()

    # Remove markdown code fences if Mistral returns them
    if content.startswith("```"):
        content = content.replace(
            "```json",
            ""
        ).replace(
            "```",
            ""
        ).strip()

    try:
        parsed_data = json.loads(content)

    except json.JSONDecodeError as exc:
        raise ValueError(
            "Mistral returned invalid JSON."
        ) from exc

    return parsed_data