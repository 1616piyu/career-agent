from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ApplicationCreate(BaseModel):

    status: str = Field(
        default="SAVED",
        min_length=1,
        max_length=30,
    )

    notes: Optional[str] = None


class ApplicationUpdate(BaseModel):

    status: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=30,
    )

    notes: Optional[str] = None


class ApplicationResponse(BaseModel):

    model_config = ConfigDict(
        from_attributes=True,
    )

    id: UUID

    user_id: UUID

    job_id: UUID

    status: str

    notes: Optional[str]

    applied_at: Optional[datetime]

    created_at: datetime

    updated_at: datetime