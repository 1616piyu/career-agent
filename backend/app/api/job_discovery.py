from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.dependencies import get_current_user
from app.models.user import User

from app.schemas.job_discovery import (
    DiscoveredJob,
    JobDiscoveryResponse,
)

from app.services.job_discovery_service import (
    search_jobs,
)


router = APIRouter(
    prefix="/job-discovery",
    tags=["Job Discovery"],
)


@router.get(
    "/search",
    response_model=JobDiscoveryResponse,
)
async def discover_jobs(
    keyword: str = Query(
        ...,
        min_length=2,
        max_length=100,
    ),
    location: str | None = Query(
        default=None,
        max_length=100,
    ),
    experience: str | None = Query(
        default=None,
        max_length=50,
    ),
    remote_only: bool = False,
    limit: int = Query(
        default=20,
        ge=1,
        le=50,
    ),
    current_user: User = Depends(
        get_current_user
    ),
):

    try:

        jobs = await search_jobs(
            keyword=keyword,
            location=location,
            experience=experience,
            remote_only=remote_only,
            limit=limit,
        )

    except Exception as exc:

        raise HTTPException(
            status_code=502,
            detail=(
                "Job source unavailable: "
                f"{str(exc)}"
            ),
        ) from exc

    return JobDiscoveryResponse(
        keyword=keyword,
        location=location,
        experience=experience,
        remote_only=remote_only,
        total=len(jobs),
        jobs=[
            DiscoveredJob(
                title=job["title"],
                company=job["company"],
                location=job["location"],
                description=job["description"],
                remote=job["remote"],
                source=job["source"],
                source_url=job["source_url"],
            )
            for job in jobs
        ],
    )