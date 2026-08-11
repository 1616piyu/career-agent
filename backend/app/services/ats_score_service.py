import re
from typing import Any, Dict, List


# ============================================================
# TEXT NORMALIZATION
# ============================================================

def normalize_text(value: Any) -> str:
    """
    Convert arbitrary resume/JD data into normalized searchable text.
    This is user-independent.
    """

    if value is None:
        return ""

    text = str(value).lower()

    text = text.replace("&", " and ")

    text = re.sub(
        r"[^a-z0-9+#.\-/ ]+",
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
# RESUME JSON -> SEARCHABLE TEXT
# ============================================================

def resume_data_to_text(
    resume_data: Any,
) -> str:
    """
    Converts parsed/optimized resume JSON into one searchable
    text representation.

    Works for dictionaries, lists and strings.
    """

    if resume_data is None:
        return ""

    if isinstance(resume_data, str):
        return normalize_text(resume_data)

    if isinstance(resume_data, dict):

        parts: List[str] = []

        for key, value in resume_data.items():

            # Ignore technical metadata that should not influence ATS.
            if str(key).lower() in {
                "id",
                "user_id",
                "resume_id",
                "created_at",
                "updated_at",
            }:
                continue

            parts.append(
                normalize_text(key)
            )

            parts.append(
                resume_data_to_text(value)
            )

        return " ".join(parts)

    if isinstance(resume_data, list):

        parts = []

        for item in resume_data:
            parts.append(
                resume_data_to_text(item)
            )

        return " ".join(parts)

    return normalize_text(resume_data)


# ============================================================
# COMMON SKILL ALIASES
# ============================================================
#
# These are GENERAL industry aliases.
# They are NOT specific to any user.
#
# Example:
# "Power BI" and "PowerBI" should be treated as the same skill.
#
# ============================================================

SKILL_ALIASES: Dict[str, List[str]] = {

    "python": [
        "python",
    ],

    "sql": [
        "sql",
    ],

    "machine learning": [
        "machine learning",
        "machine-learning",
    ],

    "deep learning": [
        "deep learning",
        "deep-learning",
    ],

    "natural language processing": [
        "natural language processing",
        "nlp",
    ],

    "generative ai": [
        "generative ai",
        "generative-ai",
        "genai",
        "generative artificial intelligence",
    ],

    "artificial intelligence": [
        "artificial intelligence",
        "ai",
    ],

    "rag": [
        "rag",
        "retrieval augmented generation",
        "retrieval-augmented generation",
    ],

    "retrieval augmented generation": [
        "rag",
        "retrieval augmented generation",
        "retrieval-augmented generation",
    ],

    "fastapi": [
        "fastapi",
    ],

    "flask": [
        "flask",
    ],

    "rest api": [
        "rest api",
        "rest apis",
        "restful api",
        "restful apis",
    ],

    "pytorch": [
        "pytorch",
    ],

    "tensorflow": [
        "tensorflow",
    ],

    "scikit-learn": [
        "scikit-learn",
        "scikit learn",
        "sklearn",
    ],

    "pandas": [
        "pandas",
    ],

    "numpy": [
        "numpy",
    ],

    "power bi": [
        "power bi",
        "powerbi",
    ],

    "tableau": [
        "tableau",
    ],

    "docker": [
        "docker",
        "docker container",
        "docker containers",
    ],

    "kubernetes": [
        "kubernetes",
        "k8s",
    ],

    "git": [
        "git",
    ],

    "github": [
        "github",
    ],

    "java": [
        "java",
    ],

    "c++": [
        "c++",
        "cpp",
    ],

    "c": [
        "c programming",
        " c ",
    ],

    "javascript": [
        "javascript",
        "js",
    ],

    "typescript": [
        "typescript",
        "ts",
    ],

    "react": [
        "react",
        "react.js",
        "reactjs",
    ],

    "node.js": [
        "node.js",
        "nodejs",
        "node js",
    ],

    "postgresql": [
        "postgresql",
        "postgres",
    ],

    "mysql": [
        "mysql",
    ],

    "mongodb": [
        "mongodb",
        "mongo db",
    ],

    "faiss": [
        "faiss",
    ],

    "langchain": [
        "langchain",
    ],

    "llm": [
        "llm",
        "large language model",
        "large language models",
    ],

    "bert": [
        "bert",
    ],

    "transformers": [
        "transformers",
        "transformer models",
    ],

    "aws": [
        "aws",
        "amazon web services",
    ],

    "azure": [
        "azure",
        "microsoft azure",
    ],

    "gcp": [
        "gcp",
        "google cloud",
        "google cloud platform",
    ],

    "excel": [
        "excel",
        "microsoft excel",
    ],

    "powerpoint": [
        "powerpoint",
        "microsoft powerpoint",
    ],

    "statistics": [
        "statistics",
        "statistical analysis",
    ],
}


# ============================================================
# EVIDENCE RELATIONSHIPS
# ============================================================
#
# These allow the system to recognize genuine related evidence
# without falsely saying it is an exact skill match.
#
# Example:
#
# JD: Generative AI
# Resume: RAG + LLM + LangChain
#
# Result:
# evidence match, not fabricated exact match.
#
# ============================================================

RELATED_EVIDENCE: Dict[str, List[str]] = {

    "generative ai": [
        "rag",
        "retrieval augmented generation",
        "llm",
        "large language model",
        "langchain",
        "claude",
        "mistral",
        "generative",
        "multi agent",
        "multi-agent",
    ],

    "deep learning": [
        "neural network",
        "neural networks",
        "cnn",
        "convolutional neural network",
        "rnn",
        "lstm",
        "transformer",
        "pytorch",
        "tensorflow",
        "deep neural network",
    ],

    "natural language processing": [
        "nlp",
        "bert",
        "sentence transformers",
        "transformer",
        "llm",
        "rag",
        "text classification",
        "text processing",
    ],

    "machine learning": [
        "scikit-learn",
        "sklearn",
        "pytorch",
        "tensorflow",
        "classification",
        "regression",
        "clustering",
        "k-means",
        "random forest",
        "xgboost",
    ],

    "rag": [
        "retrieval augmented generation",
        "vector database",
        "vector db",
        "faiss",
        "semantic retrieval",
        "document q&a",
        "document question answering",
    ],

    "rest api": [
        "fastapi",
        "flask",
        "restful",
        "api development",
    ],

    "sql": [
        "mysql",
        "postgresql",
        "postgres",
        "sqlite",
        "database queries",
    ],

    "artificial intelligence": [
        "machine learning",
        "deep learning",
        "generative ai",
        "nlp",
        "computer vision",
        "llm",
    ],
}


# ============================================================
# PHRASE MATCHING
# ============================================================

def phrase_exists(
    text: str,
    phrase: str,
) -> bool:

    normalized_phrase = normalize_text(
        phrase
    )

    if not normalized_phrase:
        return False

    # Multi-word phrase
    if " " in normalized_phrase:
        return normalized_phrase in text

    # Single-word phrase
    pattern = (
        r"(?<![a-z0-9])"
        + re.escape(normalized_phrase)
        + r"(?![a-z0-9])"
    )

    return re.search(
        pattern,
        text,
    ) is not None


# ============================================================
# CANONICAL SKILL
# ============================================================

def canonical_skill(
    skill: str,
) -> str:

    normalized = normalize_text(
        skill
    )

    for canonical, aliases in SKILL_ALIASES.items():

        if normalized == canonical:
            return canonical

        for alias in aliases:

            if normalized == normalize_text(alias):
                return canonical

    return normalized


# ============================================================
# EXACT MATCH
# ============================================================

def find_exact_match(
    skill: str,
    resume_text: str,
) -> List[str]:

    normalized_skill = canonical_skill(
        skill
    )

    aliases = SKILL_ALIASES.get(
        normalized_skill,
        [skill],
    )

    found = []

    for alias in aliases:

        if phrase_exists(
            resume_text,
            alias,
        ):
            found.append(alias)

    return found


# ============================================================
# RELATED EVIDENCE
# ============================================================

def find_related_evidence(
    skill: str,
    resume_text: str,
) -> List[str]:

    normalized_skill = canonical_skill(
        skill
    )

    related = RELATED_EVIDENCE.get(
        normalized_skill,
        [],
    )

    found = []

    for term in related:

        if phrase_exists(
            resume_text,
            term,
        ):
            found.append(term)

    return found


# ============================================================
# EVALUATE ONE REQUIREMENT
# ============================================================

def evaluate_requirement(
    skill: str,
    resume_text: str,
) -> Dict[str, Any]:

    skill = skill.strip()

    if not skill:

        return {
            "skill": skill,
            "match_type": "missing",
            "confidence": 0.0,
            "evidence": [],
        }

    exact = find_exact_match(
        skill,
        resume_text,
    )

    if exact:

        return {
            "skill": skill,
            "match_type": "exact",
            "confidence": 1.0,
            "evidence": exact,
        }

    related = find_related_evidence(
        skill,
        resume_text,
    )

    if related:

        return {
            "skill": skill,
            "match_type": "evidence",
            "confidence": 0.60,
            "evidence": related,
        }

    return {
        "skill": skill,
        "match_type": "missing",
        "confidence": 0.0,
        "evidence": [],
    }


# ============================================================
# EXTRACT JOB REQUIREMENTS
# ============================================================

def extract_job_requirements(
    job_description: str,
) -> List[str]:

    text = normalize_text(
        job_description
    )

    found: List[str] = []

    # First find known industry skills.
    for canonical, aliases in SKILL_ALIASES.items():

        for alias in aliases:

            if phrase_exists(
                text,
                alias,
            ):

                if canonical not in found:
                    found.append(canonical)

                break

    # Also preserve common requirement lines that don't map
    # to our alias dictionary.
    lines = re.split(
        r"[\n\r]+",
        str(job_description),
    )

    for line in lines:

        cleaned = re.sub(
            r"^[\s\-•*+\d.)]+",
            "",
            line,
        ).strip()

        if not cleaned:
            continue

        lower = cleaned.lower()

        requirement_words = [
            "experience with",
            "experience in",
            "knowledge of",
            "proficiency in",
            "proficient in",
            "strong",
            "skills in",
            "required",
            "requirements",
        ]

        if any(
            word in lower
            for word in requirement_words
        ):

            # Don't add huge sentences as skills.
            if len(cleaned.split()) <= 8:

                if cleaned not in found:
                    found.append(cleaned)

    return found


# ============================================================
# CALCULATE SCORE
# ============================================================

def calculate_ats_score(
    resume_data: Any,
    job_description: str,
) -> Dict[str, Any]:

    resume_text = resume_data_to_text(
        resume_data
    )

    requirements = extract_job_requirements(
        job_description
    )

    evaluations = []

    matched_skills = []
    evidence_skills = []
    missing_skills = []

    total_weight = 0.0

    for requirement in requirements:

        result = evaluate_requirement(
            requirement,
            resume_text,
        )

        evaluations.append(
            result
        )

        total_weight += (
            result["confidence"]
        )

        if result["match_type"] == "exact":

            matched_skills.append(
                requirement
            )

        elif result["match_type"] == "evidence":

            evidence_skills.append(
                requirement
            )

        else:

            missing_skills.append(
                requirement
            )

    if requirements:

        score = round(
            (
                total_weight
                / len(requirements)
            )
            * 100
        )

    else:

        score = 0

    recommendations = []

    for skill in missing_skills:

        recommendations.append(
            f"Consider adding relevant experience "
            f"or evidence for {skill}, if you genuinely "
            f"have this skill."
        )

    for skill in evidence_skills:

        recommendations.append(
            f"{skill} has related evidence in the "
            f"resume. Consider making that experience "
            f"more explicit where truthful."
        )

    if score >= 90:

        recommendations.append(
            "Excellent alignment with the detected "
            "job requirements."
        )

    elif score >= 75:

        recommendations.append(
            "Strong alignment. Review the remaining "
            "requirements before applying."
        )

    elif score >= 60:

        recommendations.append(
            "Moderate alignment. Strengthen the resume "
            "around the missing requirements where truthful."
        )

    else:

        recommendations.append(
            "Several requirements need stronger evidence "
            "in the resume."
        )

    return {
        "score": score,

        "matched_skills": matched_skills,

        "evidence_skills": evidence_skills,

        "missing_skills": missing_skills,

        "required_skills": requirements,

        "skill_evidence": evaluations,

        "recommendations": recommendations,
    }