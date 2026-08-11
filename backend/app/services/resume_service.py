import os

from sqlalchemy.orm import Session

from app.models.resume import Resume


def get_resume(db: Session, user_id):
    return (
        db.query(Resume)
        .filter(Resume.user_id == user_id)
        .first()
    )


def delete_resume(db: Session, db_resume: Resume):
    if os.path.exists(db_resume.file_path):
        os.remove(db_resume.file_path)

    db.delete(db_resume)
    db.commit()