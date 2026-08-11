from datetime import datetime, timezone
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.application import Application
from app.models.job import Job
from app.models.user import User


# ============================================================
# ALLOWED APPLICATION STATUSES
# ============================================================

ALLOWED_STATUSES = {
    "SAVED",
    "APPLIED",
    "ASSESSMENT",
    "INTERVIEW",
    "OFFER",
    "REJECTED",
    "WITHDRAWN",
}


# ============================================================
# VALIDATE STATUS
# ============================================================

def validate_status(status: str) -> str:

    status = status.upper().strip()

    if status not in ALLOWED_STATUSES:

        raise HTTPException(
            status_code=400,
            detail=(
                f"Invalid application status '{status}'. "
                f"Allowed statuses: "
                f"{', '.join(sorted(ALLOWED_STATUSES))}"
            ),
        )

    return status


# ============================================================
# GET USER JOB
# ============================================================

def get_user_job(
    db: Session,
    job_id: UUID,
    current_user: User,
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

    return job


# ============================================================
# CREATE APPLICATION
# ============================================================

def create_application(
    db: Session,
    job_id: UUID,
    current_user: User,
    status: str = "SAVED",
    notes: str | None = None,
):

    # --------------------------------------------------------
    # Verify job belongs to user
    # --------------------------------------------------------

    job = get_user_job(
        db=db,
        job_id=job_id,
        current_user=current_user,
    )

    # --------------------------------------------------------
    # Validate status
    # --------------------------------------------------------

    status = validate_status(status)

    # --------------------------------------------------------
    # Prevent duplicate application
    # --------------------------------------------------------

    existing_application = (
        db.query(Application)
        .filter(
            Application.job_id == job.id,
            Application.user_id == current_user.id,
        )
        .first()
    )

    if existing_application:

        raise HTTPException(
            status_code=409,
            detail=(
                "An application already exists "
                "for this job."
            ),
        )

    # --------------------------------------------------------
    # Set applied timestamp
    # --------------------------------------------------------

    applied_at = None

    if status == "APPLIED":

        applied_at = datetime.now(
            timezone.utc
        )

    # --------------------------------------------------------
    # Create application
    # --------------------------------------------------------

    application = Application(
        user_id=current_user.id,
        job_id=job.id,
        status=status,
        notes=notes,
        applied_at=applied_at,
    )

    db.add(application)

    try:

        db.commit()
        db.refresh(application)

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to create application.",
        )

    return application


# ============================================================
# GET ALL APPLICATIONS
# ============================================================

def get_applications(
    db: Session,
    current_user: User,
):

    return (
        db.query(Application)
        .filter(
            Application.user_id == current_user.id
        )
        .order_by(
            Application.created_at.desc()
        )
        .all()
    )


# ============================================================
# GET SINGLE APPLICATION
# ============================================================

def get_application(
    db: Session,
    application_id: UUID,
    current_user: User,
):

    application = (
        db.query(Application)
        .filter(
            Application.id == application_id,
            Application.user_id == current_user.id,
        )
        .first()
    )

    if not application:

        raise HTTPException(
            status_code=404,
            detail="Application not found.",
        )

    return application


# ============================================================
# UPDATE APPLICATION
# ============================================================

def update_application(
    db: Session,
    application_id: UUID,
    current_user: User,
    status: str | None = None,
    notes: str | None = None,
):

    application = get_application(
        db=db,
        application_id=application_id,
        current_user=current_user,
    )

    # --------------------------------------------------------
    # Update status
    # --------------------------------------------------------

    if status is not None:

        status = validate_status(status)

        application.status = status

        # Set applied_at the first time application
        # moves to APPLIED.

        if status == "APPLIED":

            if application.applied_at is None:

                application.applied_at = datetime.now(
                    timezone.utc
                )

    # --------------------------------------------------------
    # Update notes
    # --------------------------------------------------------

    if notes is not None:

        application.notes = notes

    # --------------------------------------------------------
    # Save
    # --------------------------------------------------------

    try:

        db.commit()
        db.refresh(application)

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to update application.",
        )

    return application


# ============================================================
# DELETE APPLICATION
# ============================================================

def delete_application(
    db: Session,
    application_id: UUID,
    current_user: User,
):

    application = get_application(
        db=db,
        application_id=application_id,
        current_user=current_user,
    )

    db.delete(application)

    try:

        db.commit()

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to delete application.",
        )

    return {
        "message": "Application deleted successfully.",
        "application_id": str(application_id),
    }


# ============================================================
# APPLICATION STATISTICS
# ============================================================

def get_application_stats(
    db: Session,
    current_user: User,
):

    applications = (
        db.query(Application)
        .filter(
            Application.user_id == current_user.id
        )
        .all()
    )

    # --------------------------------------------------------
    # Initialize statistics
    # --------------------------------------------------------

    stats = {
        "total": len(applications),
        "saved": 0,
        "applied": 0,
        "assessment": 0,
        "interview": 0,
        "offer": 0,
        "rejected": 0,
        "withdrawn": 0,
    }

    # --------------------------------------------------------
    # Count applications by status
    # --------------------------------------------------------

    for application in applications:

        application_status = (
            application.status.upper()
        )

        if application_status == "SAVED":

            stats["saved"] += 1

        elif application_status == "APPLIED":

            stats["applied"] += 1

        elif application_status == "ASSESSMENT":

            stats["assessment"] += 1

        elif application_status == "INTERVIEW":

            stats["interview"] += 1

        elif application_status == "OFFER":

            stats["offer"] += 1

        elif application_status == "REJECTED":

            stats["rejected"] += 1

        elif application_status == "WITHDRAWN":

            stats["withdrawn"] += 1

    return stats

# ============================================================
# APPLICATION DASHBOARD
# ============================================================

def get_application_dashboard(
    db: Session,
    current_user: User,
):
    results = (
        db.query(
            Application,
            Job,
        )
        .join(
            Job,
            Application.job_id == Job.id,
        )
        .filter(
            Application.user_id == current_user.id,
            Job.user_id == current_user.id,
        )
        .order_by(
            Application.created_at.desc()
        )
        .all()
    )

    dashboard = []

    for application, job in results:

        dashboard.append(
            {
                "application_id": application.id,
                "job_id": application.job_id,
                "job_title": job.title,
                "company": job.company,
                "status": application.status,
                "notes": application.notes,
                "applied_at": application.applied_at,
                "created_at": application.created_at,
                "updated_at": application.updated_at,
            }
        )

    return dashboard

def get_application_details(
    db: Session,
    application_id: UUID,
    current_user: User,
):
    application = (
        db.query(Application)
        .filter(
            Application.id == application_id,
            Application.user_id == current_user.id,
        )
        .first()
    )

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found.",
        )

    job = (
        db.query(Job)
        .filter(
            Job.id == application.job_id,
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
    # Job analysis / ATS information
    # --------------------------------------------------------

    original_ats_score = None
    optimized_ats_score = None
    ats_improvement = None

    try:
        from app.models.job_analysis import JobAnalysis

        job_analysis = (
            db.query(JobAnalysis)
            .filter(
                JobAnalysis.job_id == job.id
            )
            .order_by(
                JobAnalysis.created_at.desc()
            )
            .first()
        )

        if job_analysis:
            original_ats_score = getattr(
                job_analysis,
                "original_ats_score",
                None,
            )

            optimized_ats_score = getattr(
                job_analysis,
                "optimized_ats_score",
                None,
            )

            ats_improvement = getattr(
                job_analysis,
                "improvement",
                None,
            )

    except (ImportError, AttributeError):
        pass

    # --------------------------------------------------------
    # Optimized resume availability
    # --------------------------------------------------------

    optimized_resume_available = False

    try:
        from app.models.optimized_resume import OptimizedResume

        optimized_resume = (
            db.query(OptimizedResume)
            .filter(
                OptimizedResume.job_id == job.id
            )
            .first()
        )

        if optimized_resume:
            optimized_resume_available = True

    except (ImportError, AttributeError):
        pass

    # --------------------------------------------------------
    # Cover letter availability
    # --------------------------------------------------------

    cover_letter_available = False

    try:
        from app.models.cover_letter import CoverLetter

        cover_letter = (
            db.query(CoverLetter)
            .filter(
                CoverLetter.job_id == job.id,
                CoverLetter.user_id == current_user.id,
            )
            .order_by(
                CoverLetter.created_at.desc()
            )
            .first()
        )

        if cover_letter:
            cover_letter_available = True

    except (ImportError, AttributeError):
        pass

    # --------------------------------------------------------
    # Return combined application details
    # --------------------------------------------------------

    return {
        "application_id": application.id,
        "job_id": job.id,

        "job_title": job.title,
        "company": job.company,
        "job_description": getattr(
            job,
            "job_description",
            None,
        ),

        "status": application.status,
        "notes": application.notes,

        "applied_at": application.applied_at,
        "created_at": application.created_at,
        "updated_at": application.updated_at,

        "original_ats_score": original_ats_score,
        "optimized_ats_score": optimized_ats_score,
        "ats_improvement": ats_improvement,

        "optimized_resume_available": (
            optimized_resume_available
        ),

        "cover_letter_available": (
            cover_letter_available
        ),
    }