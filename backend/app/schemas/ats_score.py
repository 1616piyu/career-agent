from typing import List, Optional

from pydantic import BaseModel, Field


class SkillEvidence(BaseModel):
    skill: str
    match_type: str
    confidence: float
    evidence: List[str] = Field(default_factory=list)


class ATSScoreResponse(BaseModel):
    job_id: str

    original_ats_score: int

    optimized_ats_score: Optional[int] = None

    improvement: Optional[int] = None

    matched_skills_before: List[str] = Field(
        default_factory=list
    )

    matched_skills_after: List[str] = Field(
        default_factory=list
    )

    missing_skills_before: List[str] = Field(
        default_factory=list
    )

    missing_skills_after: List[str] = Field(
        default_factory=list
    )

    evidence_skills_before: List[str] = Field(
        default_factory=list
    )

    evidence_skills_after: List[str] = Field(
        default_factory=list
    )

    skill_evidence_before: List[SkillEvidence] = Field(
        default_factory=list
    )

    skill_evidence_after: List[SkillEvidence] = Field(
        default_factory=list
    )

    recommendations: List[str] = Field(
        default_factory=list
    )