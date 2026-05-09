"""
Job Assistant — Resume Router
"""

import os
import shutil
from fastapi import APIRouter, UploadFile, File, HTTPException
from services.resume_parser import parse_resume
from database import save_resume, get_latest_resume, get_db
from services.ats_analyzer import ATSAnalyzer
from models.schemas import APIResponse, ResumeData
from config import UPLOAD_DIR

router = APIRouter(prefix="/resume", tags=["Resume"])
ats_analyzer = ATSAnalyzer()

@router.post("/upload", response_model=APIResponse)
async def upload_resume(file: UploadFile = File(...)):
    """Upload and parse a resume file (PDF or DOCX)."""
    
    # Validate extension
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".pdf", ".docx", ".doc"]:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported.")
        
    # Save file temporarily
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Parse resume
        parsed_data = parse_resume(file_path)
        
        # Save to DB
        resume_id = await save_resume(
            raw_text=parsed_data["raw_text"],
            skills=parsed_data["skills"],
            experience=parsed_data["experience"],
            education=parsed_data["education"],
            tech_stack=parsed_data["tech_stack"],
            total_years=parsed_data["total_years_exp"]
        )
        
        # Cleanup temp file
        os.remove(file_path)
        
        return APIResponse(
            success=True,
            message="Resume parsed successfully.",
            data={
                "id": resume_id,
                "skills": parsed_data["skills"],
                "experience": parsed_data["experience"],
                "education": parsed_data["education"],
                "tech_stack": parsed_data["tech_stack"],
                "total_years_exp": parsed_data["total_years_exp"]
            }
        )
        
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Error parsing resume: {str(e)}")


@router.get("/latest", response_model=APIResponse)
async def get_latest():
    """Get the most recently uploaded resume data."""
    resume = await get_latest_resume()
    if not resume:
        return APIResponse(success=False, message="No resume found.", data=None)
        
    return APIResponse(success=True, message="Latest resume retrieved.", data=resume)

@router.get("/ats-score/{resume_id}", response_model=APIResponse)
async def get_ats_score(resume_id: int, api_key: str = None):
    """Calculate and return the ATS score for a resume, using AI if key is provided."""
    db = await get_db()
    try:
        # Fetch resume data from DB
        cursor = await db.execute("SELECT * FROM resumes WHERE id = ?", (resume_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Resume not found.")
        
        import json
        resume_data = {
            "raw_text": row["raw_text"],
            "skills": json.loads(row["skills"]),
            "experience": json.loads(row["experience"]),
            "education": json.loads(row["education"]),
            "tech_stack": json.loads(row["tech_stack"] if row["tech_stack"] else "[]"),
            "total_years_exp": row["total_years_exp"]
        }
        
        if api_key:
            result = ats_analyzer.score_with_ai(resume_data, api_key)
        else:
            result = ats_analyzer.calculate_score(resume_data)
            
        return APIResponse(success=True, message="ATS Score calculated.", data=result)
    finally:
        await db.close()
