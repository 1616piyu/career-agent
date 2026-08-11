import json
import re
import requests

from typing import Any

from app.core.config import settings


# ============================================================
# TEXT NORMALIZATION
# ============================================================

def _normalize(text: str) -> str:
    """
    Normalize text for reliable comparison.
    """

    if not text:
        return ""

    text = str(text).lower()

    text = text.replace("&", " and ")

    # Common variations
    replacements = {
        "restful api": "rest api",
        "restful apis": "rest apis",
        "restful": "rest",
        "machine-learning": "machine learning",
        "deep-learning": "deep learning",
        "natural-language-processing": "natural language processing",
        "computer-vision": "computer vision",
        "object-oriented programming": "oop",
        "object oriented programming": "oop",
        "retrieval-augmented generation": "retrieval augmented generation",
        "retrieval augmented generation": "rag",
        "ml ops": "mlops",
        "scikit learn": "scikit-learn",
    }

    for old, new in replacements.items():
        text = text.replace(old, new)

    text = re.sub(
        r"[^a-z0-9+#./\- ]+",
        " ",
        text,
    )

    text = re.sub(
        r"\s+",
        " ",
        text,
    )

    return text.strip()


# ============================================================
# RESUME TEXT BUILDER
# ============================================================

def _build_resume_text(resume: dict[str, Any]) -> str:
    """
    Convert the complete parsed resume into searchable text.
    """

    parts: list[str] = []

    if not isinstance(resume, dict):
        return ""

    # Summary
    parts.append(
        str(
            resume.get(
                "summary",
                "",
            )
        )
    )

    parts.append(
        str(
            resume.get(
                "professional_summary",
                "",
            )
        )
    )

    # Skills
    skills = resume.get(
        "skills",
        [],
    )

    if isinstance(skills, list):
        parts.extend(
            str(skill)
            for skill in skills
            if skill
        )

    # Experience
    experience = resume.get(
        "experience",
        [],
    )

    if isinstance(experience, list):

        for item in experience:

            if not isinstance(item, dict):
                continue

            parts.append(
                str(
                    item.get(
                        "role",
                        "",
                    )
                )
            )

            parts.append(
                str(
                    item.get(
                        "company",
                        "",
                    )
                )
            )

            parts.append(
                str(
                    item.get(
                        "duration",
                        "",
                    )
                )
            )

            descriptions = item.get(
                "description",
                [],
            )

            if isinstance(descriptions, list):

                parts.extend(
                    str(description)
                    for description in descriptions
                    if description
                )

    # Projects
    projects = resume.get(
        "projects",
        [],
    )

    if isinstance(projects, list):

        for project in projects:

            if not isinstance(project, dict):
                continue

            parts.append(
                str(
                    project.get(
                        "name",
                        "",
                    )
                )
            )

            parts.append(
                str(
                    project.get(
                        "details",
                        "",
                    )
                )
            )

            achievements = project.get(
                "achievements",
                [],
            )

            if isinstance(achievements, list):

                parts.extend(
                    str(achievement)
                    for achievement in achievements
                    if achievement
                )

    # Education
    education = resume.get(
        "education",
        [],
    )

    if isinstance(education, list):

        for item in education:

            if not isinstance(item, dict):
                continue

            parts.append(
                str(
                    item.get(
                        "degree",
                        "",
                    )
                )
            )

            parts.append(
                str(
                    item.get(
                        "institution",
                        "",
                    )
                )
            )

    # Certifications
    certifications = resume.get(
        "certifications",
        [],
    )

    if isinstance(certifications, list):

        parts.extend(
            str(certification)
            for certification in certifications
            if certification
        )

    return _normalize(
        " ".join(parts)
    )


# ============================================================
# SKILL ALIASES
# ============================================================

SKILL_ALIASES = {

    "aws": [
        "aws",
        "amazon web services",
    ],

    "gcp": [
        "gcp",
        "google cloud",
        "google cloud platform",
    ],

    "azure": [
        "azure",
        "microsoft azure",
    ],

    "machine learning": [
        "machine learning",
        "ml",
    ],

    "deep learning": [
        "deep learning",
    ],

    "natural language processing": [
        "natural language processing",
        "nlp",
    ],

    "computer vision": [
        "computer vision",
        "opencv",
        "yolov8",
        "yolo",
    ],

    "retrieval augmented generation": [
        "retrieval augmented generation",
        "rag",
    ],

    "docker": [
        "docker",
        "dockerization",
        "containerization",
    ],

    "mlops": [
        "mlops",
        "ml ops",
    ],

    "model deployment": [
        "model deployment",
        "deployment",
        "deployed",
        "production deployment",
    ],

    "postgresql": [
        "postgresql",
        "postgres",
    ],

    "mysql": [
        "mysql",
    ],

    "fastapi": [
        "fastapi",
    ],

    "flask": [
        "flask",
    ],

    "pytorch": [
        "pytorch",
    ],

    "tensorflow": [
        "tensorflow",
    ],

    "keras": [
        "keras",
    ],

    "scikit-learn": [
        "scikit-learn",
        "scikit learn",
        "sklearn",
    ],

    "langchain": [
        "langchain",
    ],

    "bert": [
        "bert",
    ],

    "sentence transformers": [
        "sentence transformers",
        "sentence-transformers",
    ],

    "faiss": [
        "faiss",
    ],

    "python": [
        "python",
    ],

    "sql": [
        "sql",
    ],

    "git": [
        "git",
        "github",
        "git version control",
    ],

    "github actions": [
        "github actions",
    ],

    "pandas": [
        "pandas",
    ],

    "numpy": [
        "numpy",
    ],

    "power bi": [
        "power bi",
    ],

    "tableau": [
        "tableau",
    ],

    "etl": [
        "etl",
        "etl pipeline",
        "etl pipelines",
    ],

    "rest api": [
        "rest api",
        "rest apis",
        "rest",
        "restful api",
        "restful apis",
    ],

    "sqlalchemy": [
        "sqlalchemy",
    ],

    "pydantic": [
        "pydantic",
    ],

    "jwt": [
        "jwt",
        "jwt authentication",
    ],

    "unit testing": [
        "unit testing",
        "unit tests",
        "testing",
    ],

    "data structures": [
        "data structures",
    ],

    "algorithms": [
        "algorithms",
    ],

    "oop": [
        "oop",
        "object oriented programming",
        "object-oriented programming",
    ],
}


# ============================================================
# SKILL SUPPORT CHECK
# ============================================================

def _skill_is_supported(
    skill: str,
    resume_text: str,
) -> bool:
    """
    Determine whether a skill is supported by
    the original resume.

    IMPORTANT:
    The job description itself is NEVER considered
    evidence for the candidate's skill.
    """

    normalized_skill = _normalize(
        skill
    )

    if not normalized_skill:
        return False

    normalized_resume = _normalize(
        resume_text
    )

    # Direct match
    if normalized_skill in normalized_resume:
        return True

    # Alias match
    for canonical_skill, aliases in SKILL_ALIASES.items():

        normalized_canonical = _normalize(
            canonical_skill
        )

        if (
            normalized_skill == normalized_canonical
            or normalized_skill in [
                _normalize(alias)
                for alias in aliases
            ]
        ):

            for alias in aliases:

                normalized_alias = _normalize(
                    alias
                )

                if normalized_alias in normalized_resume:
                    return True

    return False


# ============================================================
# FIND SUPPORTED JOB SKILLS
# ============================================================

def _find_supported_job_skills(
    job_description: str,
    resume_text: str,
) -> list[str]:
    """
    Extract skills explicitly appearing in the JD
    that are also supported by the original resume.
    """

    normalized_job = _normalize(
        job_description
    )

    supported: list[str] = []

    for canonical_skill, aliases in SKILL_ALIASES.items():

        for alias in aliases:

            normalized_alias = _normalize(
                alias
            )

            if (
                normalized_alias
                and normalized_alias in normalized_job
            ):

                if canonical_skill not in supported:

                    if _skill_is_supported(
                        canonical_skill,
                        resume_text,
                    ):
                        supported.append(
                            canonical_skill
                        )

                break

    return supported


# ============================================================
# CLEAN OPTIMIZED RESUME
# ============================================================

def _clean_optimized_resume(
    optimized_data: dict,
    original_resume: dict,
    job_description: str,
) -> dict:
    """
    Final anti-hallucination validation.

    The LLM can improve wording and relevance,
    but cannot create qualifications that do
    not exist in the original resume.
    """

    if not isinstance(
        optimized_data,
        dict,
    ):
        return optimized_data

    original_resume_text = _build_resume_text(
        original_resume
    )

    # --------------------------------------------------------
    # Clean skills
    # --------------------------------------------------------

    optimized_skills = optimized_data.get(
        "skills",
        [],
    )

    if not isinstance(
        optimized_skills,
        list,
    ):
        optimized_skills = []

    valid_skills = []
    unsupported_skills = []

    for skill in optimized_skills:

        if not isinstance(
            skill,
            str,
        ):
            continue

        skill = skill.strip()

        if not skill:
            continue

        if _skill_is_supported(
            skill,
            original_resume_text,
        ):

            if skill not in valid_skills:
                valid_skills.append(
                    skill
                )

        else:

            if skill not in unsupported_skills:
                unsupported_skills.append(
                    skill
                )

    optimized_data["skills"] = valid_skills

    # --------------------------------------------------------
    # Determine supported and unsupported JD skills
    # --------------------------------------------------------

    supported_job_skills = _find_supported_job_skills(
        job_description=job_description,
        resume_text=original_resume_text,
    )

    normalized_job = _normalize(
        job_description
    )

    unsupported_job_skills = []

    for canonical_skill, aliases in SKILL_ALIASES.items():

        job_contains_skill = False

        for alias in aliases:

            if _normalize(alias) in normalized_job:

                job_contains_skill = True
                break

        if not job_contains_skill:
            continue

        if not _skill_is_supported(
            canonical_skill,
            original_resume_text,
        ):

            if canonical_skill not in unsupported_job_skills:

                unsupported_job_skills.append(
                    canonical_skill
                )

    # Remove skills that were rejected from
    # optimized skills from unsupported_job_skills
    # if they were not actually requested by the JD.

    optimized_data[
        "unsupported_job_skills"
    ] = unsupported_job_skills

    optimized_data[
        "supported_job_skills"
    ] = supported_job_skills

    return optimized_data


# ============================================================
# MAIN MISTRAL OPTIMIZER
# ============================================================

def optimize_resume_with_mistral(
    parsed_resume: dict,
    job_description: str,
) -> dict:
    """
    Optimize resume using Mistral while maintaining
    strict factual grounding.
    """

    # --------------------------------------------------------
    # Validate API key
    # --------------------------------------------------------

    if not settings.mistral_api_key:

        raise RuntimeError(
            "MISTRAL_API_KEY is not configured."
        )

    # --------------------------------------------------------
    # Build resume text
    # --------------------------------------------------------

    original_resume_text = _build_resume_text(
        parsed_resume
    )

    # --------------------------------------------------------
    # Determine supported JD skills
    # --------------------------------------------------------

    supported_job_skills = _find_supported_job_skills(
        job_description=job_description,
        resume_text=original_resume_text,
    )

    # --------------------------------------------------------
    # Mistral configuration
    # --------------------------------------------------------

    api_url = (
        "https://api.mistral.ai/v1/chat/completions"
    )

    model = "mistral-small-latest"

    # --------------------------------------------------------
    # Prompt
    # --------------------------------------------------------

    prompt = f"""
You are an expert ATS resume optimizer.

Your task is to optimize a candidate's EXISTING resume
for the supplied job description.

The candidate is a real person.
Accuracy is more important than achieving a higher ATS score.

============================================================
STRICT FACTUAL RULES
============================================================

1. NEVER invent employment.
2. NEVER invent companies.
3. NEVER invent projects.
4. NEVER invent certifications.
5. NEVER invent degrees.
6. NEVER invent dates.
7. NEVER invent achievements.
8. NEVER invent metrics.
9. NEVER claim the candidate used a technology
   unless the original resume supports it.
10. NEVER add AWS unless supported by the original resume.
11. NEVER add MLOps unless supported by the original resume.
12. NEVER add Kubernetes unless supported by the original resume.
13. NEVER add TensorFlow unless supported by the original resume.
14. NEVER add a cloud platform unless supported.
15. NEVER add a job requirement merely because it appears
    in the job description.

============================================================
OPTIMIZATION RULES
============================================================

You ARE allowed to:

1. Rewrite the professional summary.
2. Reorder existing skills.
3. Emphasize skills already present.
4. Rewrite existing experience bullets.
5. Rewrite existing project descriptions.
6. Make existing experience more relevant to the JD.
7. Use ATS-friendly terminology when factually supported.
8. Combine existing evidence into stronger sentences.
9. Improve keyword placement.
10. Preserve all factual information.

If a job requires a skill that the candidate does not have,
DO NOT insert that skill.

============================================================
SUPPORTED JOB SKILLS
============================================================

These job-related skills are supported by the candidate's
original resume and MAY be emphasized:

{json.dumps(
    supported_job_skills,
    indent=2,
    ensure_ascii=False,
)}

============================================================
ORIGINAL RESUME
============================================================

{json.dumps(
    parsed_resume,
    indent=2,
    ensure_ascii=False,
)}

============================================================
JOB DESCRIPTION
============================================================

{job_description}

============================================================
OUTPUT FORMAT
============================================================

Return ONLY valid JSON.

Do NOT return Markdown.
Do NOT return ```json.
Do NOT include explanations outside JSON.

Use exactly this structure:

{{
    "professional_summary": "ATS-optimized but factual summary",

    "skills": [
        "only skills genuinely supported by the original resume"
    ],

    "experience": [
        {{
            "role": "original role",
            "company": "original company",
            "duration": "original duration",
            "description": [
                "rewritten factual bullet"
            ]
        }}
    ],

    "projects": [
        {{
            "name": "original project name",
            "details": "rewritten factual details",
            "achievements": [
                "rewritten factual achievement"
            ]
        }}
    ],

    "education": [
        {{
            "gpa": "original GPA",
            "degree": "original degree",
            "duration": "original duration",
            "institution": "original institution"
        }}
    ],

    "certifications": [
        "only original certifications"
    ]
}}

============================================================
FINAL REQUIREMENT
============================================================

Optimize the candidate's existing evidence.

Do NOT manufacture missing skills to obtain 100% ATS.

If AWS, MLOps, Kubernetes, TensorFlow, or another JD skill
is absent from the original resume, leave it absent.

The final resume should be stronger, more targeted,
more ATS-readable, and still completely truthful.
"""

    # --------------------------------------------------------
    # API request
    # --------------------------------------------------------

    headers = {
        "Authorization": (
            f"Bearer {settings.mistral_api_key}"
        ),
        "Content-Type": "application/json",
    }

    payload = {
        "model": model,

        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a factual ATS resume optimizer. "
                    "Never fabricate candidate qualifications. "
                    "Return valid JSON only."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],

        "temperature": 0.1,
    }

    # --------------------------------------------------------
    # Call Mistral
    # --------------------------------------------------------

    try:

        response = requests.post(
            api_url,
            headers=headers,
            json=payload,
            timeout=120,
        )

    except requests.RequestException as exc:

        raise RuntimeError(
            "Failed to connect to Mistral API: "
            f"{str(exc)}"
        )

    # --------------------------------------------------------
    # API error
    # --------------------------------------------------------

    if response.status_code != 200:

        raise RuntimeError(
            "Mistral API error: "
            f"{response.status_code} - "
            f"{response.text}"
        )

    # --------------------------------------------------------
    # Parse HTTP response
    # --------------------------------------------------------

    try:

        response_data = response.json()

    except ValueError as exc:

        raise RuntimeError(
            "Mistral returned an invalid HTTP response: "
            f"{str(exc)}"
        )

    # --------------------------------------------------------
    # Extract content
    # --------------------------------------------------------

    try:

        content = (
            response_data[
                "choices"
            ][0][
                "message"
            ][
                "content"
            ]
        )

    except (
        KeyError,
        IndexError,
        TypeError,
    ):

        raise RuntimeError(
            "Unexpected response received from Mistral."
        )

    # --------------------------------------------------------
    # Remove Markdown fences
    # --------------------------------------------------------

    content = content.strip()

    if content.startswith("```"):

        content = re.sub(
            r"^```(?:json)?",
            "",
            content,
            flags=re.IGNORECASE,
        )

        content = re.sub(
            r"```$",
            "",
            content,
        )

        content = content.strip()

    # --------------------------------------------------------
    # Parse JSON
    # --------------------------------------------------------

    try:

        optimized_data = json.loads(
            content
        )

    except json.JSONDecodeError as exc:

        raise RuntimeError(
            "Mistral returned invalid JSON: "
            f"{str(exc)}"
        )

    # --------------------------------------------------------
    # Final validation
    # --------------------------------------------------------

    optimized_data = _clean_optimized_resume(
        optimized_data=optimized_data,
        original_resume=parsed_resume,
        job_description=job_description,
    )

    return optimized_data