from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel


class ApplicationDashboardResponse(BaseModel):

    application_id: UUID

    job_id: UUID

    job_title: str

    company: str

    status: str

    notes: Optional[str] = None

    applied_at: Optional[datetime] = None

    created_at: datetime

    updated_at: datetime