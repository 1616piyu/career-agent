from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ApplicationDetailsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    application_id: UUID
    job_id: UUID

    job_title: str
    company: str
    job_description: Optional[str] = None

    status: str
    notes: Optional[str] = None

    applied_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    # ATS information
    original_ats_score: Optional[int] = None
    optimized_ats_score: Optional[int] = None
    ats_improvement: Optional[int] = None

    # Resume / cover letter status
    optimized_resume_available: bool
    cover_letter_available: bool