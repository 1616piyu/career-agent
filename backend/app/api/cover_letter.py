from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.job import Job
from app.models.parsed_resume import ParsedResume
from app.models.cover_letter import CoverLetter

from app.services.cover_letter_service import (
    generate_cover_letter_with_mistral,
)

from app.services.cover_letter_document_service import (
    generate_cover_letter_pdf,
)


# ============================================================
# ROUTER
# ============================================================

router = APIRouter(
    prefix="/jobs",
    tags=["Cover Letter"],
)


# ============================================================
# GENERATE COVER LETTER
# ============================================================

@router.post("/{job_id}/cover-letter")
def generate_cover_letter(
    job_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    # --------------------------------------------------------
    # Find job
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
    # Find latest parsed resume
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

    if not parsed_resume:
        raise HTTPException(
            status_code=404,
            detail="Parsed resume not found.",
        )

    # --------------------------------------------------------
    # Generate cover letter
    # --------------------------------------------------------

    try:

        cover_letter_text = (
            generate_cover_letter_with_mistral(
                job_title=job.title,
                company=job.company,
                job_description=job.job_description,
                resume_data=parsed_resume.parsed_data,
            )
        )

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=(
                "Cover letter generation failed: "
                f"{str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # Save to database
    # --------------------------------------------------------

    try:

        cover_letter = CoverLetter(
            user_id=current_user.id,
            job_id=job.id,
            content=cover_letter_text,
        )

        db.add(cover_letter)

        db.commit()

        db.refresh(cover_letter)

    except Exception as exc:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to save cover letter: "
                f"{str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # Return
    # --------------------------------------------------------

    return {
        "id": str(cover_letter.id),
        "job_id": str(job.id),
        "user_id": str(current_user.id),
        "company": job.company,
        "job_title": job.title,
        "cover_letter": cover_letter_text,
        "created_at": cover_letter.created_at,
    }


# ============================================================
# GET LATEST COVER LETTER
# ============================================================

@router.get("/{job_id}/cover-letter")
def get_cover_letter(
    job_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    # --------------------------------------------------------
    # Verify job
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
    # Find latest cover letter
    # --------------------------------------------------------

    cover_letter = (
        db.query(CoverLetter)
        .filter(
            CoverLetter.job_id == job_id,
            CoverLetter.user_id == current_user.id,
        )
        .order_by(
            CoverLetter.created_at.desc(),
        )
        .first()
    )

    if not cover_letter:
        raise HTTPException(
            status_code=404,
            detail="Cover letter not found.",
        )

    # --------------------------------------------------------
    # Return
    # --------------------------------------------------------

    return {
        "id": str(cover_letter.id),
        "job_id": str(cover_letter.job_id),
        "user_id": str(cover_letter.user_id),
        "company": job.company,
        "job_title": job.title,
        "cover_letter": cover_letter.content,
        "created_at": cover_letter.created_at,
    }


# ============================================================
# DOWNLOAD COVER LETTER PDF
# ============================================================

@router.get("/{job_id}/cover-letter/download-pdf")
def download_cover_letter_pdf(
    job_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    # --------------------------------------------------------
    # Verify job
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
    # Find latest cover letter
    # --------------------------------------------------------

    cover_letter = (
        db.query(CoverLetter)
        .filter(
            CoverLetter.job_id == job_id,
            CoverLetter.user_id == current_user.id,
        )
        .order_by(
            CoverLetter.created_at.desc(),
        )
        .first()
    )

    if not cover_letter:
        raise HTTPException(
            status_code=404,
            detail="Cover letter not found.",
        )

    # --------------------------------------------------------
    # Generate PDF
    # --------------------------------------------------------

    filename = (
        f"cover_letter_{job_id}.pdf"
    )

    try:

        file_path = generate_cover_letter_pdf(
            cover_letter_text=cover_letter.content,
            output_filename=filename,
        )

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to generate cover letter PDF: "
                f"{str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # Verify file
    # --------------------------------------------------------

    path = Path(file_path)

    if not path.exists():
        raise HTTPException(
            status_code=500,
            detail="Generated PDF was not found.",
        )

    # --------------------------------------------------------
    # Return PDF
    # --------------------------------------------------------

    return FileResponse(
        path=str(path),
        filename=filename,
        media_type="application/pdf",
    )


