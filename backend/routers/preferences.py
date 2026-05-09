"""
Job Assistant — Preferences Router
"""

from fastapi import APIRouter, HTTPException
from database import save_preferences, get_preferences
from models.schemas import APIResponse, PreferencesInput, PreferencesData

router = APIRouter(prefix="/preferences", tags=["Preferences"])

@router.post("", response_model=APIResponse)
async def set_preferences(prefs: PreferencesInput):
    """Save user job preferences."""
    try:
        pref_id = await save_preferences(
            resume_id=prefs.resume_id,
            desired_role=prefs.desired_role,
            locations=prefs.locations,
            experience_level=prefs.experience_level,
            salary_min=prefs.salary_min,
            salary_max=prefs.salary_max,
            work_mode=prefs.work_mode
        )
        
        return APIResponse(
            success=True, 
            message="Preferences saved successfully.",
            data={"id": pref_id}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{resume_id}", response_model=APIResponse)
async def fetch_preferences(resume_id: int):
    """Get preferences for a specific resume."""
    prefs = await get_preferences(resume_id)
    if not prefs:
        return APIResponse(success=False, message="Preferences not found.", data=None)
        
    return APIResponse(success=True, message="Preferences retrieved.", data=prefs)
