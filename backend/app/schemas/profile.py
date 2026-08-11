from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, HttpUrl


class ProfileCreate(BaseModel):
    full_name: str
    phone: Optional[str] = None
    location: Optional[str] = None

    linkedin: Optional[HttpUrl] = None
    github: Optional[HttpUrl] = None
    portfolio: Optional[HttpUrl] = None

    target_role: Optional[str] = None
    summary: Optional[str] = None


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None

    linkedin: Optional[HttpUrl] = None
    github: Optional[HttpUrl] = None
    portfolio: Optional[HttpUrl] = None

    target_role: Optional[str] = None
    summary: Optional[str] = None


class ProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID

    full_name: Optional[str]
    phone: Optional[str]
    location: Optional[str]

    linkedin: Optional[str]
    github: Optional[str]
    portfolio: Optional[str]

    target_role: Optional[str]
    summary: Optional[str]