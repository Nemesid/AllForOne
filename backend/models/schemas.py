"""
Job Assistant — Pydantic Models & Schemas
"""

from pydantic import BaseModel, Field
from typing import Optional


class ResumeData(BaseModel):
    """Parsed resume output."""
    id: int = 0
    skills: list[str] = []
    experience: list[dict] = []
    education: list[dict] = []
    tech_stack: list[str] = []
    total_years_exp: float = 0.0
    created_at: str = ""


class PreferencesInput(BaseModel):
    """User preferences for job search."""
    resume_id: int
    desired_role: str = Field(..., min_length=1, description="Target job role")
    locations: list[str] = Field(default=["Remote"], description="Preferred locations")
    experience_level: str = Field(default="mid", description="entry/junior/mid/senior/lead")
    salary_min: int = Field(default=0, ge=0, description="Minimum expected salary")
    salary_max: int = Field(default=0, ge=0, description="Maximum expected salary")
    work_mode: str = Field(default="any", description="remote/hybrid/onsite/any")


class PreferencesData(PreferencesInput):
    """Stored preferences."""
    id: int = 0


class JobResult(BaseModel):
    """A single job listing."""
    id: int = 0
    title: str
    company: str = ""
    location: str = ""
    url: str = ""
    source: str = ""
    description: str = ""
    skills_required: list[str] = []
    experience_required: str = ""
    salary_range: str = ""
    posted_date: str = ""
    match_score: float = 0.0
    skill_match_detail: list[str] = []
    match_breakdown: dict = {}


class JobSearchRequest(BaseModel):
    """Request payload for job search."""
    resume_id: int
    use_cache: bool = True


class SaveJobRequest(BaseModel):
    """Request to save a job."""
    job_cache_id: int
    resume_id: int
    match_score: float = 0.0
    notes: str = ""


class ExportRequest(BaseModel):
    """Export request params."""
    resume_id: int
    format: str = "csv"   # csv or json


class APIResponse(BaseModel):
    """Standard API response wrapper."""
    success: bool = True
    message: str = ""
    data: Optional[dict | list] = None
