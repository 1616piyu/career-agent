from pathlib import Path
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.job import Job
from app.models.parsed_resume import ParsedResume
from app.models.optimized_resume import OptimizedResume

from app.services.resume_document_service import (
    generate_optimized_resume_docx,
)

from app.services.resume_optimizer_service import (
    optimize_resume_with_mistral,
)

from app.schemas.ats_score import ATSScoreResponse

from app.services.ats_score_service import (
    calculate_ats_score,
)

from app.services.resume_pdf_service import (
    generate_optimized_resume_pdf,
)


router = APIRouter(
    prefix="/resume",
    tags=["Resume Optimization"],
)


# ============================================================
# ATS SCORE
# ============================================================
#
# Phase 1 behavior:
#
# BEFORE optimization:
#     Calculate ATS score using original parsed resume.
#
# AFTER optimization:
#     Calculate original score + optimized score + improvement.
#
# ============================================================

@router.post(
    "/ats-score/{job_id}",
    response_model=ATSScoreResponse,
)
def calculate_ats_score_for_resume(
    job_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # --------------------------------------------------------
    # 1. Find job belonging to current user
    # --------------------------------------------------------

    job = (
        db.query(Job)
        .filter(
            Job.id == job_id,
            Job.user_id == current_user.id,
        )
        .first()
    )

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found.",
        )

    # --------------------------------------------------------
    # 2. Find the latest parsed resume
    # --------------------------------------------------------
    #
    # We use the parsed resume associated with the user's
    # current resume workflow.
    #
    # This allows ATS scoring BEFORE optimization.
    # --------------------------------------------------------

    parsed_resume = (
        db.query(ParsedResume)
        .filter(
            ParsedResume.user_id == current_user.id,
        )
        .order_by(
            ParsedResume.id.desc(),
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

    # --------------------------------------------------------
    # 3. Calculate ORIGINAL ATS score
    # --------------------------------------------------------

    try:
        original_result = calculate_ats_score(
            resume_data=parsed_resume.parsed_data,
            job_description=job.job_description,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=(
                f"Failed to calculate original ATS score: "
                f"{str(exc)}"
            ),
        )

    original_score = int(
        original_result.get("score", 0)
    )

    # --------------------------------------------------------
    # 4. Look for an optimized resume
    # --------------------------------------------------------
    #
    # Optimization is OPTIONAL at this stage.
    #
    # If it doesn't exist:
    #     return original ATS score.
    #
    # If it exists:
    #     calculate BEFORE vs AFTER.
    # --------------------------------------------------------

    optimized_resume = (
        db.query(OptimizedResume)
        .filter(
            OptimizedResume.job_id == job_id,
            OptimizedResume.user_id == current_user.id,
        )
        .order_by(
            OptimizedResume.created_at.desc(),
        )
        .first()
    )

    # --------------------------------------------------------
    # 5. ORIGINAL SCORE ONLY
    # --------------------------------------------------------

    if optimized_resume is None:
        return {
            "job_id": str(job_id),

            "original_ats_score": original_score,

            "optimized_ats_score": None,

            "improvement": None,

            "matched_skills_before": (
                original_result.get(
                    "matched_skills",
                    [],
                )
            ),

            "matched_skills_after": [],

            "missing_skills_before": (
                original_result.get(
                    "missing_skills",
                    [],
                )
            ),

            "missing_skills_after": [],

            "recommendations": (
                original_result.get(
                    "recommendations",
                    [],
                )
            ),
        }

    # --------------------------------------------------------
    # 6. Calculate OPTIMIZED ATS score
    # --------------------------------------------------------

    try:
        optimized_result = calculate_ats_score(
            resume_data=optimized_resume.optimized_data,
            job_description=job.job_description,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=(
                f"Failed to calculate optimized ATS score: "
                f"{str(exc)}"
            ),
        )

    optimized_score = int(
        optimized_result.get("score", 0)
    )

    # --------------------------------------------------------
    # 7. Calculate improvement
    # --------------------------------------------------------

    improvement = (
        optimized_score - original_score
    )

    # --------------------------------------------------------
    # 8. Return BEFORE vs AFTER
    # --------------------------------------------------------

    return {
        "job_id": str(job_id),

        "original_ats_score": original_score,

        "optimized_ats_score": optimized_score,

        "improvement": improvement,

        "matched_skills_before": (
            original_result.get(
                "matched_skills",
                [],
            )
        ),

        "matched_skills_after": (
            optimized_result.get(
                "matched_skills",
                [],
            )
        ),

        "missing_skills_before": (
            original_result.get(
                "missing_skills",
                [],
            )
        ),

        "missing_skills_after": (
            optimized_result.get(
                "missing_skills",
                [],
            )
        ),

        "recommendations": (
            optimized_result.get(
                "recommendations",
                [],
            )
        ),
    }


# ============================================================
# OPTIMIZE RESUME
# ============================================================

@router.post(
    "/optimize/{job_id}"
)
def optimize_resume(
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

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found.",
        )

    # --------------------------------------------------------
    # 2. Find parsed resume
    # --------------------------------------------------------

    parsed_resume = (
        db.query(ParsedResume)
        .filter(
            ParsedResume.user_id == current_user.id,
        )
        .order_by(
            ParsedResume.id.desc(),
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

    # --------------------------------------------------------
    # 3. Generate optimized resume using Mistral
    # --------------------------------------------------------

    try:
        optimized_data = optimize_resume_with_mistral(
            parsed_resume=parsed_resume.parsed_data,
            job_description=job.job_description,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=(
                f"Resume optimization failed: "
                f"{str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # 4. Save optimized resume
    # --------------------------------------------------------

    optimized_resume = OptimizedResume(
        user_id=current_user.id,
        job_id=job.id,
        parsed_resume_id=parsed_resume.id,
        optimized_data=optimized_data,
    )

    try:
        db.add(optimized_resume)
        db.commit()
        db.refresh(optimized_resume)

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=(
                f"Failed to save optimized resume: "
                f"{str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # 5. Return saved result
    # --------------------------------------------------------

    return {
        "message": (
            "Resume optimized and saved successfully."
        ),

        "optimized_resume_id": str(
            optimized_resume.id
        ),

        "job_id": str(
            job.id
        ),

        "parsed_resume_id": str(
            parsed_resume.id
        ),

        "optimized_resume": (
            optimized_resume.optimized_data
        ),

        "created_at": (
            optimized_resume.created_at
        ),
    }


# ============================================================
# DOWNLOAD OPTIMIZED RESUME AS DOCX
# ============================================================

@router.get(
    "/optimized/{job_id}/download"
)
def download_optimized_resume(
    job_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # --------------------------------------------------------
    # 1. Find latest optimized resume
    # --------------------------------------------------------

    optimized_resume = (
        db.query(OptimizedResume)
        .filter(
            OptimizedResume.job_id == job_id,
            OptimizedResume.user_id == current_user.id,
        )
        .order_by(
            OptimizedResume.created_at.desc(),
        )
        .first()
    )

    if optimized_resume is None:
        raise HTTPException(
            status_code=404,
            detail="Optimized resume not found.",
        )

    # --------------------------------------------------------
    # 2. Get optimized JSON
    # --------------------------------------------------------

    optimized_data = (
        optimized_resume.optimized_data
    )

    # --------------------------------------------------------
    # 3. Generate DOCX
    # --------------------------------------------------------

    filename = (
        f"optimized_resume_{job_id}.docx"
    )

    try:
        file_path = (
            generate_optimized_resume_docx(
                optimized_data=optimized_data,
                output_filename=filename,
            )
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to generate resume document: "
                f"{str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # 4. Verify generated file
    # --------------------------------------------------------

    path = Path(file_path)

    if not path.exists():
        raise HTTPException(
            status_code=500,
            detail=(
                "Generated resume file was not found."
            ),
        )

    # --------------------------------------------------------
    # 5. Return DOCX
    # --------------------------------------------------------

    return FileResponse(
        path=str(path),
        filename=filename,
        media_type=(
            "application/vnd.openxmlformats-officedocument."
            "wordprocessingml.document"
        ),
    )


# ============================================================
# DOWNLOAD OPTIMIZED RESUME AS PDF
# ============================================================

@router.get(
    "/optimized/{job_id}/download-pdf"
)
def download_optimized_resume_pdf(
    job_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # --------------------------------------------------------
    # 1. Find latest optimized resume
    # --------------------------------------------------------

    optimized_resume = (
        db.query(OptimizedResume)
        .filter(
            OptimizedResume.job_id == job_id,
            OptimizedResume.user_id == current_user.id,
        )
        .order_by(
            OptimizedResume.created_at.desc(),
        )
        .first()
    )

    if optimized_resume is None:
        raise HTTPException(
            status_code=404,
            detail="Optimized resume not found.",
        )

    # --------------------------------------------------------
    # 2. Get optimized JSON
    # --------------------------------------------------------

    optimized_data = (
        optimized_resume.optimized_data
    )

    # --------------------------------------------------------
    # 3. Generate PDF
    # --------------------------------------------------------

    filename = (
        f"optimized_resume_{job_id}.pdf"
    )

    try:
        file_path = (
            generate_optimized_resume_pdf(
                optimized_data=optimized_data,
                output_filename=filename,
            )
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to generate PDF resume: "
                f"{str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # 4. Verify generated PDF
    # --------------------------------------------------------

    path = Path(file_path)

    if not path.exists():
        raise HTTPException(
            status_code=500,
            detail="Generated PDF file was not found.",
        )

    # --------------------------------------------------------
    # 5. Return PDF
    # --------------------------------------------------------

    return FileResponse(
        path=str(path),
        filename=filename,
        media_type="application/pdf",
    )