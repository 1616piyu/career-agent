from typing import Optional

from pydantic import BaseModel, HttpUrl


class DiscoveredJob(BaseModel):
    title: str
    company: str
    location: Optional[str] = None
    description: Optional[str] = None
    remote: bool = False
    source: str
    source_url: HttpUrl


class JobDiscoveryResponse(BaseModel):
    keyword: str
    location: Optional[str] = None
    experience: Optional[str] = None
    remote_only: bool = False
    total: int
    jobs: list[DiscoveredJob]