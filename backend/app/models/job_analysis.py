import uuid

from sqlalchemy import Column, DateTime, Float, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import ARRAY, UUID
from sqlalchemy.sql import func

from app.core.database import Base


class JobAnalysis(Base):
    __tablename__ = "job_analyses"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    user_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False,
    )

    job_id = Column(
        UUID(as_uuid=True),
        ForeignKey("jobs.id"),
        nullable=False,
    )

    parsed_resume_id = Column(
        UUID(as_uuid=True),
        ForeignKey("parsed_resumes.id"),
        nullable=False,
    )

    match_score = Column(
        Float,
        nullable=False,
    )

    matched_skills = Column(
        ARRAY(String),
        nullable=False,
        default=list,
    )

    missing_skills = Column(
        ARRAY(String),
        nullable=False,
        default=list,
    )

    required_skills = Column(
        ARRAY(String),
        nullable=False,
        default=list,
    )

    recommendations = Column(
        ARRAY(Text),
        nullable=False,
        default=list,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )