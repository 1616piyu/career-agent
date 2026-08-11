from datetime import datetime
from typing import List
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class JobAnalysisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    job_id: UUID
    parsed_resume_id: UUID

    match_score: float

    matched_skills: List[str]
    missing_skills: List[str]
    required_skills: List[str]

    recommendations: List[str]

    created_at: datetime | None = None