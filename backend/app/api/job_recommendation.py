from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.parsed_resume import ParsedResume
from app.models.user import User

from app.services.job_discovery_service import search_jobs
from app.services.job_recommendation_service import (
    infer_roles,
    build_search_keywords,
    calculate_resume_job_score,
)

router = APIRouter(
    prefix="/job-discovery",
    tags=["Job Discovery"],
)


def _is_fresher_job(job: dict) -> bool:
    """
    Return True when a job appears suitable for
    freshers / 0-1 years of experience.
    """

    title = str(job.get("title", "")).lower()
    description = str(
        job.get("description", "")
    ).lower()

    text = f"{title} {description}"

    # Strong negative indicators
    senior_keywords = [
        "senior",
        "staff engineer",
        "principal",
        "lead engineer",
        "engineering manager",
        "manager",
        "director",
        "head of",
        "architect",
        "vp ",
        "vice president",
        "5+ years",
        "6+ years",
        "7+ years",
        "8+ years",
        "9+ years",
        "10+ years",
    ]

    for keyword in senior_keywords:
        if keyword in text:
            return False

    # Positive fresher indicators
    fresher_keywords = [
        "fresher",
        "fresh graduate",
        "recent graduate",
        "new graduate",
        "entry level",
        "entry-level",
        "graduate",
        "trainee",
        "intern",
        "internship",
        "0-1 years",
        "0-1 year",
        "0 to 1 year",
        "0 to 2 years",
        "less than 1 year",
        "junior",
        "associate",
    ]

    for keyword in fresher_keywords:
        if keyword in text:
            return True

    # If no explicit experience information exists,
    # allow it for now. The discovery service may already
    # have applied the experience filter.
    return True


def _matches_location(
    job: dict,
    location: str | None,
) -> bool:
    """
    Basic location filtering.
    """

    if not location:
        return True

    requested = location.lower().strip()

    job_location = str(
        job.get("location", "")
    ).lower()

    description = str(
        job.get("description", "")
    ).lower()

    text = f"{job_location} {description}"

    # India should match common Indian locations.
    if requested == "india":
        indian_locations = [
            "india",
            "bengaluru",
            "bangalore",
            "hyderabad",
            "pune",
            "mumbai",
            "delhi",
            "new delhi",
            "gurgaon",
            "gurugram",
            "noida",
            "chennai",
            "kolkata",
            "ahmedabad",
            "jaipur",
            "kochi",
            "indore",
            "bhubaneswar",
            "remote",
        ]

        return any(
            item in text
            for item in indian_locations
        )

    return requested in text


def _matches_remote(
    job: dict,
    remote_only: bool,
) -> bool:
    if not remote_only:
        return True

    return bool(job.get("remote", False))


@router.get("/recommendations")
async def recommend_jobs(
    location: str | None = None,
    experience: str | None = None,
    remote_only: bool = False,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Recommend jobs based on the user's parsed resume.

    Phase 1:
    - Infer suitable roles
    - Search jobs
    - Filter location
    - Filter fresher/0-1 year jobs
    - Filter remote jobs when requested
    - Remove duplicates
    - Calculate resume match score
    - Return ranked jobs
    """

    # --------------------------------------------------------
    # 1. Validate limit
    # --------------------------------------------------------

    if limit < 1:
        raise HTTPException(
            status_code=400,
            detail="Limit must be at least 1.",
        )

    if limit > 50:
        limit = 50

    # --------------------------------------------------------
    # 2. Find parsed resume
    # --------------------------------------------------------

    parsed_resume = (
        db.query(ParsedResume)
        .filter(
            ParsedResume.user_id == current_user.id
        )
        .first()
    )

    if parsed_resume is None:
        raise HTTPException(
            status_code=404,
            detail=(
                "Parsed resume not found. "
                "Upload and parse your resume first."
            ),
        )

    parsed_data = parsed_resume.parsed_data or {}

    # --------------------------------------------------------
    # 3. Infer candidate roles
    # --------------------------------------------------------

    roles = infer_roles(parsed_data)

    keywords = build_search_keywords(
        parsed_data
    )

    if not keywords:
        raise HTTPException(
            status_code=400,
            detail=(
                "Could not determine suitable "
                "career roles from the resume."
            ),
        )

    # --------------------------------------------------------
    # 4. Search jobs
    # --------------------------------------------------------

    all_jobs = []

    # Search with a reasonable number of results per keyword.
    search_limit = max(limit, 10)

    for keyword in keywords:
        try:
            jobs = await search_jobs(
                keyword=keyword,
                location=location,
                experience=experience,
                remote_only=remote_only,
                limit=search_limit,
            )

            if jobs:
                all_jobs.extend(jobs)

        except Exception:
            # Do not allow one failed source/query to
            # completely break recommendations.
            continue

    # --------------------------------------------------------
    # 5. Remove duplicates
    # --------------------------------------------------------

    unique_jobs = {}

    for job in all_jobs:

        source_url = str(
            job.get("source_url", "")
        ).strip()

        if not source_url:
            continue

        unique_jobs[source_url] = job

    jobs = list(
        unique_jobs.values()
    )

    # --------------------------------------------------------
    # 6. Apply Phase-1 filters
    # --------------------------------------------------------

    filtered_jobs = []

    for job in jobs:

        if not _matches_location(
            job,
            location,
        ):
            continue

        if not _matches_remote(
            job,
            remote_only,
        ):
            continue

        if experience:
            experience_lower = (
                experience.lower().strip()
            )

            # Our current target is fresher / 0-1 year.
            if (
                "0-1" in experience_lower
                or "fresher" in experience_lower
                or "entry" in experience_lower
            ):
                if not _is_fresher_job(job):
                    continue

        filtered_jobs.append(job)

    jobs = filtered_jobs

    # --------------------------------------------------------
    # 7. Calculate resume match score
    # --------------------------------------------------------

    for job in jobs:

        job["resume_match_score"] = (
            calculate_resume_job_score(
                parsed_data,
                job,
            )
        )

    # --------------------------------------------------------
    # 8. Sort by resume match
    # --------------------------------------------------------

    jobs.sort(
        key=lambda job: (
            job.get(
                "resume_match_score",
                0,
            ),
            job.get(
                "relevance_score",
                0,
            ),
        ),
        reverse=True,
    )

    # --------------------------------------------------------
    # 9. Return recommendations
    # --------------------------------------------------------

    return {
        "message": (
            "Jobs recommended based on "
            "the uploaded resume."
        ),
        "roles_detected": roles,
        "search_keywords": keywords,
        "filters": {
            "location": location,
            "experience": experience,
            "remote_only": remote_only,
        },
        "total": min(
            len(jobs),
            limit,
        ),
        "jobs": jobs[:limit],
    }