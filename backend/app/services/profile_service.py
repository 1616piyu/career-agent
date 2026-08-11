from sqlalchemy.orm import Session

from app.models.profile import Profile
from app.schemas.profile import ProfileCreate, ProfileUpdate


def get_profile(db: Session, user_id):
    return db.query(Profile).filter(Profile.user_id == user_id).first()


def create_profile(db: Session, user_id, profile: ProfileCreate):
    data = profile.model_dump()

    # Convert HttpUrl objects to strings
    for field in ["linkedin", "github", "portfolio"]:
        if data.get(field):
            data[field] = str(data[field])

    db_profile = Profile(
        user_id=user_id,
        **data,
    )

    db.add(db_profile)
    db.commit()
    db.refresh(db_profile)

    return db_profile


def update_profile(db: Session, db_profile: Profile, profile: ProfileUpdate):
    update_data = profile.model_dump(exclude_unset=True)

    # Convert HttpUrl objects to strings
    for field in ["linkedin", "github", "portfolio"]:
        if update_data.get(field):
            update_data[field] = str(update_data[field])

    for key, value in update_data.items():
        setattr(db_profile, key, value)

    db.commit()
    db.refresh(db_profile)

    return db_profile


def delete_profile(db: Session, db_profile: Profile):
    db.delete(db_profile)
    db.commit()