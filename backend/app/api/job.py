from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.job import Job
from app.models.resume import Resume
from app.models.parsed_resume import ParsedResume
from app.models.job_analysis import JobAnalysis

from app.schemas.job_analysis import JobAnalysisResponse

from app.services.job_analysis_service import (
    analyze_job_with_mistral,
)


router = APIRouter(
    prefix="/jobs",
    tags=["Jobs"],
)


# ============================================================
# CREATE JOB
# ============================================================

@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
)
def create_job(
    title: str,
    company: str,
    job_description: str,
    source_url: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    job = Job(
        user_id=current_user.id,
        title=title,
        company=company,
        job_description=job_description,
        source_url=source_url,
    )

    db.add(job)
    db.commit()
    db.refresh(job)

    return {
        "id": str(job.id),
        "user_id": str(job.user_id),
        "title": job.title,
        "company": job.company,
        "job_description": job.job_description,
        "source_url": job.source_url,
        "created_at": job.created_at,
    }


# ============================================================
# GET ALL JOBS
# ============================================================

@router.get("")
def list_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    jobs = (
        db.query(Job)
        .filter(
            Job.user_id == current_user.id
        )
        .order_by(
            Job.created_at.desc()
        )
        .all()
    )

    return [
        {
            "id": str(job.id),
            "user_id": str(job.user_id),
            "title": job.title,
            "company": job.company,
            "job_description": job.job_description,
            "source_url": job.source_url,
            "created_at": job.created_at,
        }
        for job in jobs
    ]


# ============================================================
# JOB ANALYSIS
# ============================================================

@router.post(
    "/{job_id}/analyze",
    response_model=JobAnalysisResponse,
)
def analyze_job(
    job_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    # --------------------------------------------------------
    # 1. Find job
    # --------------------------------------------------------

    job = (
        db.query(Job)
        .filter(
            Job.id == job_id,
            Job.user_id == current_user.id,
        )
        .first()
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found.",
        )

    # --------------------------------------------------------
    # 2. Find CURRENT uploaded resume
    # --------------------------------------------------------

    resume = (
        db.query(Resume)
        .filter(
            Resume.user_id == current_user.id,
        )
        .first()
    )

    if not resume:
        raise HTTPException(
            status_code=404,
            detail=(
                "Resume not found. "
                "Please upload a resume first."
            ),
        )

    # --------------------------------------------------------
    # 3. Find ParsedResume belonging to CURRENT resume
    #
    # IMPORTANT:
    #
    # Do NOT search only by user_id.
    #
    # A user can have historical parsed resumes.
    # New job analysis must use the parsed version of
    # the user's CURRENT resume.
    # --------------------------------------------------------

    parsed_resume = (
        db.query(ParsedResume)
        .filter(
            ParsedResume.resume_id == resume.id,
        )
        .first()
    )

    if not parsed_resume:
        raise HTTPException(
            status_code=404,
            detail=(
                "The current resume has not been parsed yet. "
                "Please parse your current resume first."
            ),
        )

    # --------------------------------------------------------
    # 4. Analyze CURRENT resume against job
    # --------------------------------------------------------

    try:
        result = analyze_job_with_mistral(
            resume_data=parsed_resume.parsed_data,
            job_description=job.job_description,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=(
                "Job analysis failed: "
                f"{str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # 5. Validate Mistral response
    # --------------------------------------------------------

    required_keys = {
        "match_score",
        "matched_skills",
        "missing_skills",
        "required_skills",
        "recommendations",
    }

    if not isinstance(result, dict):
        raise HTTPException(
            status_code=500,
            detail=(
                "Mistral returned an invalid analysis format."
            ),
        )

    missing_keys = (
        required_keys - set(result.keys())
    )

    if missing_keys:
        raise HTTPException(
            status_code=500,
            detail=(
                "Mistral returned incomplete analysis. "
                f"Missing fields: "
                f"{', '.join(sorted(missing_keys))}"
            ),
        )

    # --------------------------------------------------------
    # 6. Clean and normalize result
    # --------------------------------------------------------

    try:
        match_score = float(
            result["match_score"]
        )

        matched_skills = [
            str(skill)
            for skill in result.get(
                "matched_skills",
                [],
            )
        ]

        missing_skills = [
            str(skill)
            for skill in result.get(
                "missing_skills",
                [],
            )
        ]

        required_skills = [
            str(skill)
            for skill in result.get(
                "required_skills",
                [],
            )
        ]

        recommendations = [
            str(item)
            for item in result.get(
                "recommendations",
                [],
            )
        ]

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=(
                "Invalid analysis data returned by "
                f"Mistral: {str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # Keep score within 0-100
    # --------------------------------------------------------

    match_score = max(
        0.0,
        min(
            100.0,
            match_score,
        ),
    )

    # --------------------------------------------------------
    # 7. Save analysis
    # --------------------------------------------------------

    try:
        analysis = JobAnalysis(
            user_id=current_user.id,
            job_id=job.id,
            parsed_resume_id=parsed_resume.id,
            match_score=match_score,
            matched_skills=matched_skills,
            missing_skills=missing_skills,
            required_skills=required_skills,
            recommendations=recommendations,
        )

        db.add(analysis)
        db.commit()
        db.refresh(analysis)

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to save job analysis: "
                f"{str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # 8. Return analysis
    # --------------------------------------------------------

    return analysis


# ============================================================
# GET LATEST JOB ANALYSIS
# ============================================================

@router.get(
    "/{job_id}/analysis",
    response_model=JobAnalysisResponse,
)
def get_job_analysis(
    job_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    # --------------------------------------------------------
    # 1. Verify job belongs to current user
    # --------------------------------------------------------

    job = (
        db.query(Job)
        .filter(
            Job.id == job_id,
            Job.user_id == current_user.id,
        )
        .first()
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found.",
        )

    # --------------------------------------------------------
    # 2. Get latest analysis
    # --------------------------------------------------------

    analysis = (
        db.query(JobAnalysis)
        .filter(
            JobAnalysis.job_id == job_id,
            JobAnalysis.user_id == current_user.id,
        )
        .order_by(
            JobAnalysis.created_at.desc()
        )
        .first()
    )

    # --------------------------------------------------------
    # 3. Check analysis exists
    # --------------------------------------------------------

    if not analysis:
        raise HTTPException(
            status_code=404,
            detail=(
                "Job analysis not found. "
                "Run POST /jobs/{job_id}/analyze first."
            ),
        )

    # --------------------------------------------------------
    # 4. Return analysis
    # --------------------------------------------------------

    return analysis


# ============================================================
# GET SINGLE JOB
# ============================================================

@router.get("/{job_id}")
def get_job(
    job_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    job = (
        db.query(Job)
        .filter(
            Job.id == job_id,
            Job.user_id == current_user.id,
        )
        .first()
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found.",
        )

    return {
        "id": str(job.id),
        "user_id": str(job.user_id),
        "title": job.title,
        "company": job.company,
        "job_description": job.job_description,
        "source_url": job.source_url,
        "created_at": job.created_at,
    }


# ============================================================
# UPDATE JOB
# ============================================================

@router.put("/{job_id}")
def update_job(
    job_id: UUID,
    title: str | None = None,
    company: str | None = None,
    job_description: str | None = None,
    source_url: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    job = (
        db.query(Job)
        .filter(
            Job.id == job_id,
            Job.user_id == current_user.id,
        )
        .first()
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found.",
        )

    if title is not None:
        job.title = title

    if company is not None:
        job.company = company

    if job_description is not None:
        job.job_description = job_description

    if source_url is not None:
        job.source_url = source_url

    db.commit()
    db.refresh(job)

    return {
        "id": str(job.id),
        "user_id": str(job.user_id),
        "title": job.title,
        "company": job.company,
        "job_description": job.job_description,
        "source_url": job.source_url,
        "created_at": job.created_at,
    }


# ============================================================
# DELETE JOB
# ============================================================

@router.delete("/{job_id}")
def delete_job(
    job_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    job = (
        db.query(Job)
        .filter(
            Job.id == job_id,
            Job.user_id == current_user.id,
        )
        .first()
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found.",
        )

    db.delete(job)
    db.commit()

    return {
        "message": "Job deleted successfully.",
        "job_id": str(job_id),
    }