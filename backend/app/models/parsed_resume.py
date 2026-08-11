import uuid

from sqlalchemy import Column, ForeignKey, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class ParsedResume(Base):
    __tablename__ = "parsed_resumes"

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

    resume_id = Column(
        UUID(as_uuid=True),
        ForeignKey(
            "resumes.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    raw_text = Column(
        Text,
        nullable=False,
    )

    parsed_data = Column(
        JSONB,
        nullable=False,
    )

    user = relationship(
        "User",
        backref="parsed_resumes",
    )

    resume = relationship(
        "Resume",
        backref="parsed_resumes",
    )