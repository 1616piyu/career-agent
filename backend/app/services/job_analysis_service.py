import json

from mistralai.client import Mistral

from app.core.config import settings


def analyze_job_with_mistral(
    resume_data: dict,
    job_description: str,
) -> dict:

    if not settings.mistral_api_key:
        raise ValueError(
            "MISTRAL_API_KEY is not configured."
        )

    client = Mistral(
        api_key=settings.mistral_api_key
    )

    prompt = f"""
You are an expert technical recruiter and ATS resume analyzer.

Analyze the candidate's resume against the job description.

Return ONLY valid JSON.
Do not return markdown.
Do not use ```json.

Use exactly this structure:

{{
    "match_score": 0,
    "matched_skills": [],
    "missing_skills": [],
    "required_skills": [],
    "recommendations": []
}}

Candidate Resume:

{json.dumps(resume_data, indent=2)}

Job Description:

{job_description}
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

    if content.startswith("```"):
        content = (
            content
            .replace("```json", "")
            .replace("```", "")
            .strip()
        )

    try:
        result = json.loads(content)

    except json.JSONDecodeError as exc:
        raise ValueError(
            f"Mistral returned invalid JSON: {content}"
        ) from exc

    return result