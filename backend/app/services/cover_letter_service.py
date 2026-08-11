import requests

from app.core.config import settings


def generate_cover_letter_with_mistral(
    job_title: str,
    company: str,
    job_description: str,
    resume_data: dict,
) -> str:
    """
    Generate a truthful, job-specific cover letter using Mistral.

    The supplied resume is the source of truth.
    The model must not claim unsupported skills,
    experience, certifications, achievements, or metrics.
    """

    # ========================================================
    # 1. Check Mistral API key
    # ========================================================

    if not settings.mistral_api_key:
        raise ValueError(
            "MISTRAL_API_KEY is not configured."
        )

    # ========================================================
    # 2. Extract resume information
    # ========================================================

    candidate_name = (
        resume_data.get("name")
        or resume_data.get("full_name")
        or resume_data.get("candidate_name")
        or ""
    )

    resume_summary = resume_data.get(
        "professional_summary",
        "",
    )

    if not resume_summary:
        resume_summary = resume_data.get(
            "summary",
            "",
        )

    skills = resume_data.get(
        "skills",
        [],
    )

    experience = resume_data.get(
        "experience",
        [],
    )

    projects = resume_data.get(
        "projects",
        [],
    )

    education = resume_data.get(
        "education",
        [],
    )

    certifications = resume_data.get(
        "certifications",
        [],
    )

    # ========================================================
    # 3. Build candidate evidence
    # ========================================================

    candidate_evidence = f"""
CANDIDATE NAME:
{candidate_name}

PROFESSIONAL SUMMARY:
{resume_summary}

SKILLS:
{skills}

EXPERIENCE:
{experience}

PROJECTS:
{projects}

EDUCATION:
{education}

CERTIFICATIONS:
{certifications}
"""

    # ========================================================
    # 4. Prompt
    # ========================================================

    prompt = f"""
You are an expert technical recruiter and professional
cover-letter writer.

Your task is to write a concise, natural, human-written
cover letter for the candidate applying to the job below.

============================================================
JOB INFORMATION
============================================================

JOB TITLE:
{job_title}

COMPANY:
{company}

JOB DESCRIPTION:
{job_description}

============================================================
CANDIDATE INFORMATION
============================================================

{candidate_evidence}

============================================================
STRICT TRUTHFULNESS RULES
============================================================

The candidate information above is the ONLY source of truth.

You MUST follow these rules:

1. Never invent experience.

2. Never invent a technology or skill.

3. Never claim the candidate has a skill simply because
   that skill appears in the job description.

4. If a technology appears in the job description but is
   NOT supported by the candidate information, do NOT say
   that the candidate has experience with it.

5. Do NOT claim AWS experience unless AWS is explicitly
   supported by the candidate information.

6. Do NOT claim MLOps experience unless MLOps is explicitly
   supported by the candidate information.

7. Do NOT claim Kubernetes, TensorFlow, Keras, Azure,
   GCP, or any other technology unless it is supported
   by the candidate information.

8. Do NOT invent certifications.

9. Do NOT invent employment history.

10. Do NOT invent project results or metrics.

11. Do NOT improve, exaggerate, or fabricate statistics.

12. Only mention achievements that are explicitly present
    in the candidate information.

13. If the candidate does not meet a particular requirement,
    simply focus on the strongest relevant qualifications.
    Do not draw attention to every missing skill.

14. Do not claim the candidate is an expert in something
    unless the supplied information supports that claim.

============================================================
WRITING RULES
============================================================

1. Write between 250 and 400 words.

2. Make the letter specifically relevant to the job.

3. Use the candidate's actual experience and projects.

4. Prioritize the strongest skills relevant to the job.

5. Mention relevant technical technologies naturally.

6. Explain why the candidate is interested in the role.

7. Keep the writing professional but human.

8. Avoid excessive corporate buzzwords.

9. Avoid generic statements that could apply to any company.

10. Do not mention ATS.

11. Do not mention this prompt.

12. Do not mention that you are an AI.

13. Do not use Markdown.

14. Do not use bullet points.

15. Do not use headings such as "Cover Letter".

16. Do not use placeholders.

17. Never write:
    [Your Name]
    [Candidate Name]
    [Name]
    <Name>
    [Company Name]
    [Job Title]

18. Use the actual company name:
    {company}

19. Use the actual job title:
    {job_title}

20. Begin naturally with:

    Dear Hiring Manager,

21. End professionally.

22. If the candidate's name is available, end with:

    Best regards,
    {candidate_name}

23. If the candidate's name is NOT available, end only with:

    Best regards,

    Do NOT create a fake name.

============================================================
FINAL REQUIREMENT
============================================================

Return ONLY the final cover letter.

Do not return explanations.
Do not return analysis.
Do not return JSON.
Do not return Markdown.
"""

    # ========================================================
    # 5. Mistral API
    # ========================================================

    url = (
        "https://api.mistral.ai/v1/chat/completions"
    )

    headers = {
        "Authorization": (
            f"Bearer {settings.mistral_api_key}"
        ),
        "Content-Type": "application/json",
    }

    payload = {
        "model": "mistral-small-latest",
        "messages": [
            {
                "role": "system",
                "content": (
                    "You write truthful, professional "
                    "technical cover letters. "
                    "Never fabricate candidate information."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
        "temperature": 0.2,
        "max_tokens": 1000,
    }

    # ========================================================
    # 6. Send request
    # ========================================================

    try:

        response = requests.post(
            url,
            headers=headers,
            json=payload,
            timeout=60,
        )

    except requests.RequestException as exc:

        raise RuntimeError(
            f"Failed to connect to Mistral API: {str(exc)}"
        )

    # ========================================================
    # 7. Handle API errors
    # ========================================================

    if response.status_code != 200:

        raise RuntimeError(
            "Mistral API error: "
            f"{response.status_code} "
            f"{response.text}"
        )

    # ========================================================
    # 8. Parse response
    # ========================================================

    try:

        data = response.json()

        cover_letter = (
            data["choices"][0]["message"]["content"]
            .strip()
        )

    except (
        KeyError,
        IndexError,
        TypeError,
        ValueError,
    ):

        raise RuntimeError(
            "Invalid response received from Mistral API."
        )

    # ========================================================
    # 9. Remove accidental Markdown
    # ========================================================

    cover_letter = (
        cover_letter
        .replace("**", "")
        .replace("__", "")
    )

    # ========================================================
    # 10. Remove accidental placeholders
    # ========================================================

    forbidden_placeholders = [
        "[Your Name]",
        "[Candidate Name]",
        "[Name]",
        "<Name>",
        "[Company Name]",
        "[Job Title]",
    ]

    for placeholder in forbidden_placeholders:

        cover_letter = cover_letter.replace(
            placeholder,
            "",
        )

    # ========================================================
    # 11. Final cleanup
    # ========================================================

    cover_letter = cover_letter.strip()

    if not cover_letter:
        raise RuntimeError(
            "Mistral returned an empty cover letter."
        )

    return cover_letter