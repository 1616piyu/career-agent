from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, HttpUrl


class JobCreate(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    job_description: str
    source_url: Optional[HttpUrl] = None


class JobResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    title: Optional[str]
    company: Optional[str]
    job_description: str
    source_url: Optional[str]
    created_at: Optional[datetime]