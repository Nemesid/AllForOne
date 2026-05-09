"""
Job Assistant — Jobs Router
"""

from fastapi import APIRouter, HTTPException
from database import get_latest_resume, get_preferences, cache_jobs, get_cached_jobs, save_job, get_saved_jobs, unsave_job
from services.job_scraper import JobScraperService
from services.deduplicator import deduplicate_jobs
from services.matcher import rank_jobs
from models.schemas import APIResponse, JobSearchRequest, SaveJobRequest

router = APIRouter(prefix="/jobs", tags=["Jobs"])
scraper_service = JobScraperService()

@router.post("/search", response_model=APIResponse)
async def search_jobs(req: JobSearchRequest):
    """Search, deduplicate, score, and return jobs based on resume and preferences."""
    
    # 1. Fetch Resume & Preferences
    # For MVP, we'll just grab the latest if resume_id is 0
    resume = await get_latest_resume() if req.resume_id == 0 else await get_latest_resume() # Note: Should fetch by ID in prod
    if not resume:
        raise HTTPException(status_code=400, detail="Please upload a resume first.")
        
    prefs = await get_preferences(resume["id"])
    if not prefs:
        raise HTTPException(status_code=400, detail="Please set your preferences first.")

    # 2. Check Cache
    raw_jobs = []
    if req.use_cache:
        cached = await get_cached_jobs(hours=6)
        # Filter cache slightly based on role
        query = prefs["desired_role"].lower()
        raw_jobs = [j for j in cached if query in j["title"].lower() or query in j["description"].lower()]
        
    # 3. Scrape if no cache or cache disabled
    if not raw_jobs:
        # Join locations to a single string for simple scraping, or search Worldwide if remote
        loc_query = ", ".join(prefs["locations"]) if prefs["locations"] else ""
        if prefs["work_mode"].lower() == "remote":
            loc_query = "Remote"
            
        raw_jobs = scraper_service.aggregate_jobs(
            query=prefs["desired_role"],
            resume=resume,
            location=loc_query,
            experience_level=prefs["experience_level"],
            work_mode=prefs["work_mode"]
        )
        
        # Cache new jobs
        if raw_jobs:
            await cache_jobs(raw_jobs)
            
    if not raw_jobs:
        return APIResponse(success=True, message="No jobs found for the given criteria.", data=[])

    # 4. Deduplicate
    unique_jobs = deduplicate_jobs(raw_jobs)
    
    # 5. Score & Rank
    ranked_jobs = rank_jobs(unique_jobs, resume, prefs)
    
    return APIResponse(
        success=True, 
        message=f"Found {len(ranked_jobs)} matched jobs.",
        data=ranked_jobs
    )


@router.post("/save", response_model=APIResponse)
async def save_user_job(req: SaveJobRequest):
    """Save a job to user's favorites."""
    try:
        saved_id = await save_job(req.job_cache_id, req.resume_id, req.match_score, req.notes)
        return APIResponse(success=True, message="Job saved.", data={"id": saved_id})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/saved/{resume_id}", response_model=APIResponse)
async def fetch_saved_jobs(resume_id: int):
    """Get all saved jobs for a resume."""
    try:
        jobs = await get_saved_jobs(resume_id)
        return APIResponse(success=True, message="Saved jobs retrieved.", data=jobs)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
        
@router.delete("/saved/{saved_id}", response_model=APIResponse)
async def delete_saved_job(saved_id: int):
    """Remove a job from saved list."""
    try:
        await unsave_job(saved_id)
        return APIResponse(success=True, message="Job removed from saved list.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
