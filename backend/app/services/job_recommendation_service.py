from typing import Any


ROLE_KEYWORDS = {
    "ai/ml": [
        "ai", "ml", "machine learning", "artificial intelligence",
        "deep learning", "nlp", "computer vision", "pytorch",
        "tensorflow", "llm", "rag"
    ],
    "data analyst": [
        "data analyst", "data analysis", "sql", "excel",
        "power bi", "tableau", "python", "statistics"
    ],
    "data scientist": [
        "data scientist", "machine learning", "python",
        "statistics", "pandas", "scikit-learn", "sql"
    ],
    "data engineer": [
        "data engineer", "etl", "sql", "python", "spark",
        "airflow", "data pipeline", "aws", "azure"
    ],
    "software": [
        "software engineer", "software developer", "developer",
        "python", "java", "javascript", "api", "backend"
    ],
    "qa": [
        "qa", "quality assurance", "software testing",
        "automation testing", "selenium", "pytest"
    ],
    "devops": [
        "devops", "docker", "kubernetes", "ci/cd",
        "aws", "azure", "linux", "terraform"
    ],
}


def _collect_resume_text(parsed_data: dict[str, Any]) -> str:
    parts = []

    for key in [
        "summary",
        "skills",
        "education",
        "experience",
        "projects",
        "certifications",
    ]:
        value = parsed_data.get(key)

        if value:
            parts.append(str(value))

    return " ".join(parts).lower()


def infer_roles(parsed_data: dict[str, Any]) -> list[str]:
    resume_text = _collect_resume_text(parsed_data)

    role_scores = []

    for role, keywords in ROLE_KEYWORDS.items():
        score = sum(
            1
            for keyword in keywords
            if keyword.lower() in resume_text
        )

        if score > 0:
            role_scores.append((role, score))

    role_scores.sort(
        key=lambda item: item[1],
        reverse=True,
    )

    return [
        role
        for role, _ in role_scores[:5]
    ]


def build_search_keywords(
    parsed_data: dict[str, Any],
) -> list[str]:

    roles = infer_roles(parsed_data)

    keywords = []

    for role in roles:
        if role == "ai/ml":
            keywords.extend([
                "AI/ML Engineer",
                "Machine Learning Engineer",
                "AI Engineer",
            ])

        elif role == "data analyst":
            keywords.extend([
                "Data Analyst",
                "Business Analyst",
            ])

        elif role == "data scientist":
            keywords.extend([
                "Data Scientist",
                "Machine Learning Engineer",
            ])

        elif role == "data engineer":
            keywords.extend([
                "Data Engineer",
                "ETL Developer",
            ])

        elif role == "software":
            keywords.extend([
                "Software Engineer",
                "Software Developer",
                "Backend Developer",
            ])

        elif role == "qa":
            keywords.extend([
                "QA Engineer",
                "Test Engineer",
            ])

        elif role == "devops":
            keywords.extend([
                "DevOps Engineer",
                "Cloud Engineer",
            ])

    return list(dict.fromkeys(keywords))


def calculate_resume_job_score(
    parsed_data: dict[str, Any],
    job: dict[str, Any],
) -> int:

    resume_text = _collect_resume_text(
        parsed_data
    )

    job_text = (
        f"{job.get('title', '')} "
        f"{job.get('description', '')}"
    ).lower()

    if not job_text.strip():
        return 0

    score = 0

    # Match candidate skills against job
    skills = parsed_data.get("skills", [])

    if isinstance(skills, list):
        for skill in skills:
            skill_text = str(skill).lower().strip()

            if skill_text and skill_text in job_text:
                score += 5

    # Strong title matching
    title = str(
        job.get("title", "")
    ).lower()

    for role in infer_roles(parsed_data):
        for keyword in ROLE_KEYWORDS.get(
            role,
            [],
        ):
            if keyword in title:
                score += 10

    return min(score, 100)