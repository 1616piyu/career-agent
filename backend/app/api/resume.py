import os
import uuid

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.resume import Resume
from app.models.user import User
from app.models.parsed_resume import ParsedResume

from app.schemas.resume import ResumeResponse

from app.services.resume_service import (
    get_resume,
)

from app.services.parser_service import (
    extract_resume_text,
    parse_resume_with_mistral,
)


router = APIRouter(
    prefix="/resume",
    tags=["Resume"],
)


# ============================================================
# CONFIGURATION
# ============================================================

UPLOAD_FOLDER = "uploads/resumes"

ALLOWED_EXTENSIONS = {
    ".pdf",
    ".docx",
}

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


# ============================================================
# UPLOAD RESUME
# ============================================================

@router.post(
    "/upload",
    response_model=ResumeResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # --------------------------------------------------------
    # Only one active resume per user
    # --------------------------------------------------------

    existing_resume = get_resume(
        db,
        current_user.id,
    )

    if existing_resume:
        raise HTTPException(
            status_code=400,
            detail=(
                "A resume is already uploaded. "
                "Please replace or delete the existing resume first."
            ),
        )

    # --------------------------------------------------------
    # Validate filename
    # --------------------------------------------------------

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Resume filename is required.",
        )

    extension = os.path.splitext(
        file.filename
    )[1].lower()

    # --------------------------------------------------------
    # Validate extension
    # --------------------------------------------------------

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed.",
        )

    # --------------------------------------------------------
    # Read file
    # --------------------------------------------------------

    content = await file.read()

    # --------------------------------------------------------
    # Validate file size
    # --------------------------------------------------------

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds 10 MB.",
        )

    if len(content) == 0:
        raise HTTPException(
            status_code=400,
            detail="Uploaded resume is empty.",
        )

    # --------------------------------------------------------
    # Generate secure stored filename
    # --------------------------------------------------------

    stored_filename = (
        f"{uuid.uuid4()}{extension}"
    )

    # --------------------------------------------------------
    # Create upload directory
    # --------------------------------------------------------

    os.makedirs(
        UPLOAD_FOLDER,
        exist_ok=True,
    )

    file_path = os.path.join(
        UPLOAD_FOLDER,
        stored_filename,
    )

    # --------------------------------------------------------
    # Save physical file
    # --------------------------------------------------------

    try:
        with open(file_path, "wb") as f:
            f.write(content)

    except OSError as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not save resume: {str(exc)}",
        )

    # --------------------------------------------------------
    # Save resume database record
    # --------------------------------------------------------

    db_resume = Resume(
        user_id=current_user.id,
        original_filename=file.filename,
        stored_filename=stored_filename,
        file_path=file_path,
        file_size=len(content),
        file_type=extension,
    )

    try:
        db.add(db_resume)
        db.commit()
        db.refresh(db_resume)

    except Exception:
        # If DB operation fails, remove uploaded file
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except OSError:
                pass

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Could not save resume information.",
        )

    return db_resume


# ============================================================
# GET CURRENT USER RESUME
# ============================================================

@router.get(
    "/me",
    response_model=ResumeResponse,
)
def read_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = get_resume(
        db,
        current_user.id,
    )

    if resume is None:
        raise HTTPException(
            status_code=404,
            detail="Resume not found.",
        )

    return resume


# ============================================================
# DELETE CURRENT USER RESUME
# ============================================================

@router.delete("/me")
def remove_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = get_resume(
        db,
        current_user.id,
    )

    if resume is None:
        raise HTTPException(
            status_code=404,
            detail="Resume not found.",
        )

    # --------------------------------------------------------
    # Delete physical resume file
    # --------------------------------------------------------

    if (
        resume.file_path
        and os.path.exists(resume.file_path)
    ):
        try:
            os.remove(resume.file_path)
        except OSError:
            pass

    # --------------------------------------------------------
    # Delete ONLY the active Resume record
    #
    # IMPORTANT:
    #
    # We intentionally DO NOT delete ParsedResume here.
    #
    # Old ParsedResume records may be referenced by
    # JobAnalysis records.
    #
    # The database foreign key uses ON DELETE SET NULL,
    # so deleting this Resume will preserve historical
    # ParsedResume + JobAnalysis records.
    # --------------------------------------------------------

    db.delete(resume)

    try:
        db.commit()

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Could not delete resume: {str(exc)}",
        )

    return {
        "message": "Resume deleted successfully."
    }


# ============================================================
# AI RESUME PARSER
# ============================================================

@router.post("/parse")
def parse_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # --------------------------------------------------------
    # 1. Find CURRENT uploaded resume
    # --------------------------------------------------------

    resume = get_resume(
        db,
        current_user.id,
    )

    if resume is None:
        raise HTTPException(
            status_code=404,
            detail=(
                "Resume not found. "
                "Upload a resume first."
            ),
        )

    # --------------------------------------------------------
    # 2. Check whether THIS specific resume was parsed
    #
    # IMPORTANT:
    #
    # Do NOT check only user_id.
    #
    # A user can replace Resume A with Resume B.
    # Resume B must be allowed to get a new ParsedResume.
    # --------------------------------------------------------

    existing_parsed_resume = (
        db.query(ParsedResume)
        .filter(
            ParsedResume.resume_id == resume.id
        )
        .first()
    )

    if existing_parsed_resume:
        raise HTTPException(
            status_code=400,
            detail="This resume has already been parsed.",
        )

    # --------------------------------------------------------
    # 3. Extract text
    # --------------------------------------------------------

    try:
        resume_text = extract_resume_text(
            resume.file_path,
            resume.file_type,
        )

        if not resume_text:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Could not extract text from resume."
                ),
            )

        # ----------------------------------------------------
        # 4. Parse using Mistral
        # ----------------------------------------------------

        parsed_data = parse_resume_with_mistral(
            resume_text
        )

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=(
                f"Resume parsing failed: {str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # 5. Save parsed resume
    #
    # IMPORTANT:
    #
    # Connect ParsedResume to THIS Resume.
    # --------------------------------------------------------

    parsed_resume = ParsedResume(
        user_id=current_user.id,
        resume_id=resume.id,
        raw_text=resume_text,
        parsed_data=parsed_data,
    )

    try:
        db.add(parsed_resume)
        db.commit()
        db.refresh(parsed_resume)

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=(
                f"Could not save parsed resume: {str(exc)}"
            ),
        )

    # --------------------------------------------------------
    # 6. Return parsed result
    # --------------------------------------------------------

    return {
        "message": "Resume parsed successfully.",
        "resume_id": str(resume.id),
        "parsed_resume_id": str(parsed_resume.id),
        "parsed_data": parsed_data,
    }


# ============================================================
# GET CURRENT PARSED RESUME
# ============================================================

@router.get("/parsed")
def get_parsed_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # --------------------------------------------------------
    # Find CURRENT uploaded resume first
    # --------------------------------------------------------

    resume = get_resume(
        db,
        current_user.id,
    )

    if resume is None:
        raise HTTPException(
            status_code=404,
            detail="Resume not found.",
        )

    # --------------------------------------------------------
    # Find ParsedResume belonging to CURRENT Resume
    # --------------------------------------------------------

    parsed_resume = (
        db.query(ParsedResume)
        .filter(
            ParsedResume.resume_id == resume.id
        )
        .first()
    )

    if parsed_resume is None:
        raise HTTPException(
            status_code=404,
            detail=(
                "Parsed resume not found. "
                "Parse your resume first."
            ),
        )

    return {
        "id": str(parsed_resume.id),
        "user_id": str(parsed_resume.user_id),
        "resume_id": str(parsed_resume.resume_id),
        "raw_text": parsed_resume.raw_text,
        "parsed_data": parsed_resume.parsed_data,
    }