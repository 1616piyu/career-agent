from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.job import Job
from app.models.parsed_resume import ParsedResume
from app.models.optimized_resume import OptimizedResume

from app.services.job_analysis_service import analyze_job_with_mistral
from app.services.ats_score_service import calculate_ats_score
from app.services.cover_letter_service import generate_cover_letter_with_mistral


router = APIRouter(
    prefix="/career-agent",
    tags=["Career Agent"],
)


# ============================================================
# COMPLETE CAREER ANALYSIS
# ============================================================

@router.post("/analyze/{job_id}")
def career_agent_analysis(
    job_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Complete Career Agent analysis.

    Combines:
    - Job
    - Parsed Resume
    - Job Analysis
    - ATS Score
    - Cover Letter

    This endpoint does NOT replace the existing APIs.
    """

    # --------------------------------------------------------
    # 1. Find user's job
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
    # 2. Find latest parsed resume
    # --------------------------------------------------------

    parsed_resume = (
        db.query(ParsedResume)
        .filter(
            ParsedResume.user_id == current_user.id
        )
        .order_by(
            ParsedResume.id.desc()
        )
        .first()
    )

    if not parsed_resume:
        raise HTTPException(
            status_code=404,
            detail=(
                "Parsed resume not found. "
                "Upload and parse your resume first."
            ),
        )

    resume_data = parsed_resume.parsed_data

    # --------------------------------------------------------
    # 3. Job analysis
    # --------------------------------------------------------

    try:
        analysis = analyze_job_with_mistral(
            resume_data=resume_data,
            job_description=job.job_description,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Job analysis failed: {str(exc)}",
        )

    # --------------------------------------------------------
    # 4. ATS score
    # --------------------------------------------------------

    try:
        ats_result = calculate_ats_score(
            resume_data=resume_data,
            job_description=job.job_description,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"ATS scoring failed: {str(exc)}",
        )

    # --------------------------------------------------------
    # 5. Cover letter
    # --------------------------------------------------------

    try:
        cover_letter = generate_cover_letter_with_mistral(
            job_title=job.title or "Job Position",
            company=job.company or "Company",
            job_description=job.job_description,
            resume_data=resume_data,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Cover letter generation failed: {str(exc)}",
        )

    # --------------------------------------------------------
    # 6. Check optimized resume
    # --------------------------------------------------------

    optimized_resume = (
        db.query(OptimizedResume)
        .filter(
            OptimizedResume.job_id == job.id,
            OptimizedResume.user_id == current_user.id,
        )
        .order_by(
            OptimizedResume.created_at.desc()
        )
        .first()
    )

    optimized_resume_available = (
        optimized_resume is not None
    )

    # --------------------------------------------------------
    # 7. Return complete Career Agent result
    # --------------------------------------------------------

    return {
        "job": {
            "id": str(job.id),
            "title": job.title,
            "company": job.company,
            "source_url": job.source_url,
        },

        "resume": {
            "parsed_resume_id": str(
                parsed_resume.id
            ),
        },

        "job_analysis": {
            "match_score": analysis.get(
                "match_score",
                0,
            ),
            "matched_skills": analysis.get(
                "matched_skills",
                [],
            ),
            "missing_skills": analysis.get(
                "missing_skills",
                [],
            ),
            "required_skills": analysis.get(
                "required_skills",
                [],
            ),
            "recommendations": analysis.get(
                "recommendations",
                [],
            ),
        },

        "ats_score": {
            "score": ats_result.get(
                "score",
                0,
            ),
            "matched_skills": ats_result.get(
                "matched_skills",
                [],
            ),
            "missing_skills": ats_result.get(
                "missing_skills",
                [],
            ),
            "recommendations": ats_result.get(
                "recommendations",
                [],
            ),
        },

        "resume_optimization": {
            "available": optimized_resume_available,
            "optimized_resume_id": (
                str(optimized_resume.id)
                if optimized_resume
                else None
            ),
        },

        "cover_letter": {
            "available": True,
            "content": cover_letter,
        },
    }