"""
Job Assistant — Deduplicator Service

Identifies and merges duplicate job listings from different platforms
using fuzzy string matching.
"""

from rapidfuzz import fuzz

def deduplicate_jobs(jobs: list[dict], similarity_threshold: float = 85.0) -> list[dict]:
    """
    Remove duplicate jobs from the list.
    If a duplicate is found, the one with more details (e.g. description length) is kept.
    """
    if not jobs:
        return []

    unique_jobs = []
    
    for current_job in jobs:
        is_duplicate = False
        duplicate_idx = -1
        
        # Compare with already unique jobs
        for i, unique_job in enumerate(unique_jobs):
            # Same company?
            company_match = fuzz.ratio(
                current_job.get("company", "").lower(), 
                unique_job.get("company", "").lower()
            )
            
            if company_match > 90:
                # Same title?
                title_match = fuzz.ratio(
                    current_job.get("title", "").lower(), 
                    unique_job.get("title", "").lower()
                )
                
                # Same location? (looser match since remote/city might differ slightly)
                loc_match = fuzz.partial_ratio(
                    current_job.get("location", "").lower(), 
                    unique_job.get("location", "").lower()
                )
                
                # If company + title are very similar, and location has some overlap
                if title_match > similarity_threshold and (loc_match > 70 or current_job.get("location") == "" or unique_job.get("location") == ""):
                    is_duplicate = True
                    duplicate_idx = i
                    break
        
        if not is_duplicate:
            unique_jobs.append(current_job)
        else:
            # Decide which duplicate to keep
            existing_job = unique_jobs[duplicate_idx]
            
            # Prefer the one with a longer description or more parsed skills
            curr_score = len(current_job.get("description", "")) + len(current_job.get("skills_required", [])) * 50
            exist_score = len(existing_job.get("description", "")) + len(existing_job.get("skills_required", [])) * 50
            
            if curr_score > exist_score:
                unique_jobs[duplicate_idx] = current_job
                
    return unique_jobs
