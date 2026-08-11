from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ResumeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID

    original_filename: str
    stored_filename: str
    file_path: str

    file_size: int
    file_type: str

    uploaded_at: datetime