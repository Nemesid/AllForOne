"""
Job Assistant — Export Router
"""

import csv
import io
import json
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse, Response
from database import get_saved_jobs

router = APIRouter(prefix="/export", tags=["Export"])

@router.get("/jobs", response_class=Response)
async def export_jobs(resume_id: int, format: str = "csv"):
    """Export saved jobs as CSV or JSON."""
    
    jobs = await get_saved_jobs(resume_id)
    if not jobs:
        raise HTTPException(status_code=404, detail="No saved jobs to export.")
        
    if format.lower() == "json":
        # Prepare JSON response
        json_data = json.dumps(jobs, indent=2)
        return Response(
            content=json_data,
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=saved_jobs.json"}
        )
        
    elif format.lower() == "csv":
        # Prepare CSV response
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Header
        writer.writerow([
            "Title", "Company", "Location", "Match Score", "URL", 
            "Source", "Salary Range", "Experience Required", "Saved Date", "Notes"
        ])
        
        # Rows
        for job in jobs:
            writer.writerow([
                job.get("title", ""),
                job.get("company", ""),
                job.get("location", ""),
                job.get("match_score", 0),
                job.get("url", ""),
                job.get("source", ""),
                job.get("salary_range", ""),
                job.get("experience_required", ""),
                job.get("saved_at", "").split(" ")[0],
                job.get("notes", "")
            ])
            
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=saved_jobs.csv"}
        )
        
    else:
        raise HTTPException(status_code=400, detail="Unsupported format. Use csv or json.")
