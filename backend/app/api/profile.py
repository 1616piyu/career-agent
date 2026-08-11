from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.profile import (
    ProfileCreate,
    ProfileUpdate,
    ProfileResponse,
)
from app.services.profile_service import (
    create_profile,
    delete_profile,
    get_profile,
    update_profile,
)

router = APIRouter(
    prefix="/profile",
    tags=["Profile"],
)


@router.post(
    "",
    response_model=ProfileResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_user_profile(
    profile: ProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_profile = get_profile(db, current_user.id)

    if existing_profile:
        raise HTTPException(
            status_code=400,
            detail="Profile already exists.",
        )

    return create_profile(db, current_user.id, profile)


@router.get(
    "/me",
    response_model=ProfileResponse,
)
def read_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    profile = get_profile(db, current_user.id)

    if profile is None:
        raise HTTPException(
            status_code=404,
            detail="Profile not found.",
        )

    return profile


@router.put(
    "/me",
    response_model=ProfileResponse,
)
def update_user_profile(
    profile: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db_profile = get_profile(db, current_user.id)

    if db_profile is None:
        raise HTTPException(
            status_code=404,
            detail="Profile not found.",
        )

    return update_profile(db, db_profile, profile)


@router.delete("/me")
def delete_user_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db_profile = get_profile(db, current_user.id)

    if db_profile is None:
        raise HTTPException(
            status_code=404,
            detail="Profile not found.",
        )

    delete_profile(db, db_profile)

    return {
        "message": "Profile deleted successfully."
    }