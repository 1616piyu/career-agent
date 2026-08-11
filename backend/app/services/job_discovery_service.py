import html
import re
from typing import Any

import httpx

from app.core.config import settings


ADZUNA_API = "https://api.adzuna.com/v1/api/jobs"
ARBEITNOW_API = "https://www.arbeitnow.com/api/job-board-api"
REMOTIVE_API = "https://remotive.com/api/remote-jobs"


def clean_html(text: str | None) -> str:
    if not text:
        return ""

    text = html.unescape(text)
    text = re.sub(
        r"<(script|style).*?>.*?</\1>",
        " ",
        text,
        flags=re.IGNORECASE | re.DOTALL,
    )
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text)

    return text.strip()


def normalize_text(value: str | None) -> str:
    if not value:
        return ""

    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9+#./ -]", " ", value)
    value = re.sub(r"\s+", " ", value)

    return value


def keyword_variants(keyword: str) -> list[str]:
    normalized = normalize_text(keyword)

    if not normalized:
        return []

    variants = [normalized]

    if "ai/ml" in normalized:
        variants.extend([
            "artificial intelligence",
            "machine learning",
            "ai engineer",
            "ml engineer",
        ])

    if normalized in {"aiml", "ai ml", "ai/ml"}:
        variants.extend([
            "artificial intelligence",
            "machine learning",
            "ai engineer",
            "ml engineer",
            "machine learning engineer",
        ])

    if "data analyst" in normalized:
        variants.extend([
            "data analysis",
            "business analyst",
            "analytics",
        ])

    if "data scientist" in normalized:
        variants.extend([
            "data science",
            "machine learning",
            "analytics",
        ])

    if "data engineer" in normalized:
        variants.extend([
            "data engineering",
            "etl",
            "data pipeline",
        ])

    if "software engineer" in normalized:
        variants.extend([
            "software developer",
            "developer",
            "sde",
        ])

    return list(dict.fromkeys(variants))


def matches_keyword(
    job: dict[str, Any],
    keyword: str,
) -> bool:

    variants = keyword_variants(keyword)

    if not variants:
        return True

    title = normalize_text(job.get("title", ""))
    description = normalize_text(
        clean_html(job.get("description"))
    )

    combined = f"{title} {description}"

    return any(
        variant in combined
        for variant in variants
    )


# ============================================================
# LOCATION
# ============================================================

INDIA_LOCATIONS = [
    "india",
    "remote india",
    "bangalore",
    "bengaluru",
    "mumbai",
    "delhi",
    "new delhi",
    "hyderabad",
    "pune",
    "chennai",
    "noida",
    "gurgaon",
    "gurugram",
    "kolkata",
    "ahmedabad",
    "jaipur",
    "kochi",
    "indore",
    "lucknow",
    "chandigarh",
    "coimbatore",
]


def matches_location(
    job: dict[str, Any],
    location: str | None,
) -> bool:

    if not location:
        return True

    requested = normalize_text(location)
    job_location = normalize_text(
        job.get("location", "")
    )

    if not requested:
        return True

    if requested in job_location:
        return True

    if requested == "india":
        return any(
            city in job_location
            for city in INDIA_LOCATIONS
        )

    if requested in {"bangalore", "bengaluru"}:
        return (
            "bangalore" in job_location
            or "bengaluru" in job_location
        )

    return requested in job_location


# ============================================================
# EXPERIENCE / SENIORITY
# ============================================================

TITLE_SENIOR_KEYWORDS = [
    "senior",
    "sr.",
    "sr ",
    "lead",
    "principal",
    "staff",
    "manager",
    "director",
    "head",
    "chief",
    "vp",
    "vice president",
    "architect",
]

DESCRIPTION_SENIOR_KEYWORDS = [
    "3+ years",
    "4+ years",
    "5+ years",
    "6+ years",
    "7+ years",
    "8+ years",
    "3 years of experience",
    "4 years of experience",
    "5 years of experience",
    "6 years of experience",
    "7 years of experience",
    "8 years of experience",
]


ENTRY_TITLE_KEYWORDS = [
    "intern",
    "internship",
    "trainee",
    "graduate",
    "fresher",
    "junior",
    "associate",
    "entry level",
    "entry-level",
    "apprentice",
]


def title_is_senior(
    job: dict[str, Any],
) -> bool:

    title = normalize_text(
        job.get("title", "")
    )

    for keyword in TITLE_SENIOR_KEYWORDS:

        if keyword == "sr.":
            if "sr." in str(
                job.get("title", "")
            ).lower():
                return True
            continue

        if keyword in title:
            return True

    # Explicit numbered seniority:
    # Data Scientist III, Engineer II, etc.
    if re.search(
        r"\b(?:i{2,}|iv|v)\b",
        title,
    ):
        return True

    return False


def description_requires_experience(
    job: dict[str, Any],
) -> bool:

    description = normalize_text(
        clean_html(
            job.get("description")
        )
    )

    for keyword in DESCRIPTION_SENIOR_KEYWORDS:

        if keyword in description:
            return True

    matches = re.findall(
        r"(\d+)\+?\s*(?:years?|yrs?)"
        r"(?:\s+of)?\s+experience",
        description,
    )

    for value in matches:

        try:
            years = int(value)
        except ValueError:
            continue

        if years >= 3:
            return True

    return False


def is_entry_level_job(
    job: dict[str, Any],
) -> bool:

    # IMPORTANT:
    # Title seniority has priority over description text.
    if title_is_senior(job):
        return False

    title = normalize_text(
        job.get("title", "")
    )

    # Strong entry-level title signals.
    for keyword in ENTRY_TITLE_KEYWORDS:

        if keyword in title:
            return True

    description = normalize_text(
        clean_html(
            job.get("description")
        )
    )

    # Explicit fresher/entry-level language.
    explicit_entry_keywords = [
        "entry level",
        "entry-level",
        "fresh graduate",
        "recent graduate",
        "new graduate",
        "fresher",
        "no experience required",
        "no prior experience",
        "0-1 years",
        "0-1 year",
        "0 to 1 years",
        "0 to 1 year",
    ]

    for keyword in explicit_entry_keywords:

        if keyword in description:
            return True

    return False


def has_senior_requirement(
    job: dict[str, Any],
) -> bool:

    # Title is the strongest signal.
    if title_is_senior(job):
        return True

    return description_requires_experience(job)


def matches_experience(
    job: dict[str, Any],
    experience: str | None,
) -> bool:

    if not experience:
        return True

    requested = normalize_text(
        experience
    )

    if requested in {
        "fresher",
        "entry level",
        "entry-level",
        "0-1",
        "0-1 years",
        "0-1 year",
        "junior",
        "graduate",
        "new graduate",
    }:

        # Never allow senior/lead/etc.
        if title_is_senior(job):
            return False

        # Never allow explicit 3+ year requirements.
        if description_requires_experience(job):
            return False

        return is_entry_level_job(job)

    if requested in {
        "0-2",
        "0-2 years",
    }:

        if title_is_senior(job):
            return False

        if description_requires_experience(job):
            return False

        return True

    return True


# ============================================================
# REMOTE
# ============================================================

def is_remote_job(
    job: dict[str, Any],
) -> bool:

    if bool(job.get("remote", False)):
        return True

    title = normalize_text(
        job.get("title", "")
    )

    location = normalize_text(
        job.get("location", "")
    )

    description = normalize_text(
        clean_html(
            job.get("description")
        )
    )

    combined = (
        f"{title} {location} {description}"
    )

    remote_keywords = [
        "remote",
        "work from home",
        "work-from-home",
        "distributed",
        "anywhere",
        "remote india",
    ]

    return any(
        keyword in combined
        for keyword in remote_keywords
    )


# ============================================================
# RELEVANCE SCORE
# ============================================================

def calculate_relevance_score(
    job: dict[str, Any],
    keyword: str,
) -> int:

    title = normalize_text(
        job.get("title", "")
    )

    description = normalize_text(
        clean_html(
            job.get("description")
        )
    )

    variants = keyword_variants(keyword)

    if not variants:
        return 0

    score = 0

    for variant in variants:

        if variant in title:
            score += 35

        elif variant in description:
            score += 10

    if is_entry_level_job(job):
        score += 10

    if has_senior_requirement(job):
        score -= 80

    return max(
        0,
        min(score, 100),
    )


# ============================================================
# NORMALIZE
# ============================================================

def normalize_job(
    job: dict[str, Any],
    source: str,
) -> dict[str, Any]:

    return {
        "title": job.get(
            "title",
            "Unknown",
        ),
        "company": job.get(
            "company_name",
            job.get(
                "company",
                "Unknown",
            ),
        ),
        "location": job.get(
            "location",
            "",
        ),
        "description": clean_html(
            job.get(
                "description",
                "",
            )
        ),
        "remote": is_remote_job(job),
        "source": source,
        "source_url": job.get("url"),
    }


def job_identity(
    job: dict[str, Any],
) -> str:

    url = str(
        job.get("source_url")
        or ""
    ).strip().lower()

    if url:
        return url

    title = normalize_text(
        job.get("title")
    )

    company = normalize_text(
        job.get("company")
    )

    return f"{title}|{company}"


# ============================================================
# ADZUNA
# ============================================================

async def fetch_adzuna_jobs(
    client: httpx.AsyncClient,
    keyword: str,
    location: str | None,
    limit: int,
) -> list[dict[str, Any]]:

    if not settings.adzuna_app_id:
        return []

    if not settings.adzuna_app_key:
        return []

    params = {
        "app_id": settings.adzuna_app_id,
        "app_key": settings.adzuna_app_key,
        "results_per_page": min(
            max(limit, 10),
            50,
        ),
        "what": keyword,
        "where": location or "India",
        "content-type": "application/json",
    }

    try:

        response = await client.get(
            f"{ADZUNA_API}/in/search/1",
            params=params,
        )

        response.raise_for_status()

        data = response.json()

    except (
        httpx.HTTPStatusError,
        httpx.RequestError,
        ValueError,
    ):
        return []

    results = []

    for job in data.get(
        "results",
        [],
    ):

        location_data = job.get(
            "location",
            {},
        )

        if isinstance(
            location_data,
            dict,
        ):
            job_location = (
                location_data.get(
                    "display_name"
                )
                or ", ".join(
                    location_data.get(
                        "area",
                        [],
                    )
                )
            )
        else:
            job_location = str(
                location_data
            )

        company_data = job.get(
            "company",
            {},
        )

        if isinstance(
            company_data,
            dict,
        ):
            company_name = (
                company_data.get(
                    "display_name"
                )
                or "Unknown"
            )
        else:
            company_name = str(
                company_data
            )

        results.append(
            {
                "title": job.get(
                    "title",
                    "Unknown",
                ),
                "company_name": company_name,
                "location": job_location,
                "description": job.get(
                    "description",
                    "",
                ),
                "remote": False,
                "url": job.get(
                    "redirect_url"
                ),
            }
        )

    return results


# ============================================================
# ARBEITNOW FALLBACK
# ============================================================

async def fetch_arbeitnow_jobs(
    client: httpx.AsyncClient,
    max_pages: int = 3,
) -> list[dict[str, Any]]:

    all_jobs = []

    for page in range(
        1,
        max_pages + 1,
    ):

        try:

            response = await client.get(
                ARBEITNOW_API,
                params={
                    "page": page
                },
            )

            if response.status_code == 429:
                break

            response.raise_for_status()

            data = response.json()

        except (
            httpx.HTTPStatusError,
            httpx.RequestError,
            ValueError,
        ):
            break

        page_jobs = data.get(
            "data",
            [],
        )

        if not page_jobs:
            break

        all_jobs.extend(page_jobs)

    return all_jobs


# ============================================================
# REMOTIVE FALLBACK
# ============================================================

async def fetch_remotive_jobs(
    client: httpx.AsyncClient,
    keyword: str,
) -> list[dict[str, Any]]:

    try:

        response = await client.get(
            REMOTIVE_API,
            params={
                "search": keyword,
            },
        )

        response.raise_for_status()

        data = response.json()

        jobs = []

        for job in data.get(
            "jobs",
            [],
        ):

            jobs.append(
                {
                    "title": job.get(
                        "title",
                        "Unknown",
                    ),
                    "company_name": job.get(
                        "company_name",
                        "Unknown",
                    ),
                    "location": job.get(
                        "candidate_required_location",
                        "Remote",
                    ),
                    "description": job.get(
                        "description",
                        "",
                    ),
                    "remote": True,
                    "url": job.get("url"),
                }
            )

        return jobs

    except (
        httpx.HTTPStatusError,
        httpx.RequestError,
        ValueError,
    ):
        return []


# ============================================================
# MAIN SEARCH
# ============================================================

async def search_jobs(
    keyword: str,
    location: str | None = None,
    experience: str | None = None,
    remote_only: bool = False,
    limit: int = 20,
) -> list[dict]:

    if not keyword.strip():
        return []

    async with httpx.AsyncClient(
        timeout=20.0,
        follow_redirects=True,
        headers={
            "User-Agent": "Career-Agent/1.0"
        },
    ) as client:

        # Primary
        adzuna_jobs = (
            await fetch_adzuna_jobs(
                client,
                keyword,
                location,
                limit,
            )
        )

        # Fallback
        arbeitnow_jobs = []

        if not adzuna_jobs:
            arbeitnow_jobs = (
                await fetch_arbeitnow_jobs(
                    client
                )
            )

        # Remote fallback
        remotive_jobs = []

        if remote_only:
            remotive_jobs = (
                await fetch_remotive_jobs(
                    client,
                    keyword,
                )
            )

        all_jobs = []

        for job in adzuna_jobs:
            job["_source"] = "Adzuna"
            all_jobs.append(job)

        for job in arbeitnow_jobs:
            job["_source"] = "Arbeitnow"
            all_jobs.append(job)

        for job in remotive_jobs:
            job["_source"] = "Remotive"
            all_jobs.append(job)

    results = []
    seen = set()

    for raw_job in all_jobs:

        if not matches_keyword(
            raw_job,
            keyword,
        ):
            continue

        if not matches_location(
            raw_job,
            location,
        ):
            continue

        if not matches_experience(
            raw_job,
            experience,
        ):
            continue

        remote = is_remote_job(raw_job)

        if remote_only and not remote:
            continue

        source = raw_job.get(
            "_source",
            "Unknown",
        )

        normalized = normalize_job(
            raw_job,
            source,
        )

        if not normalized.get(
            "source_url"
        ):
            continue

        identity = job_identity(
            normalized
        )

        if identity in seen:
            continue

        seen.add(identity)

        normalized[
            "relevance_score"
        ] = calculate_relevance_score(
            raw_job,
            keyword,
        )

        normalized[
            "entry_level"
        ] = is_entry_level_job(
            raw_job
        )

        normalized[
            "senior_requirement"
        ] = has_senior_requirement(
            raw_job
        )

        results.append(normalized)

    results.sort(
        key=lambda job: (
            job["relevance_score"],
            job["entry_level"],
            not job["senior_requirement"],
        ),
        reverse=True,
    )

    return results[:limit]