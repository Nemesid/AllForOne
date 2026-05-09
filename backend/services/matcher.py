"""
Job Assistant — Matcher Algorithm

Scores a job against a parsed resume based on:
- Skill match
- Experience alignment
- Location preference
- Salary expectation
"""

import math
from config import WEIGHT_SKILL_MATCH, WEIGHT_EXPERIENCE, WEIGHT_LOCATION, WEIGHT_SALARY

def score_job(job: dict, resume: dict, preferences: dict) -> dict:
    """
    Calculate a match score for a single job.
    Returns the job dictionary with added score and breakdown.
    """
    
    # 1. Skill Match (0-100)
    job_skills = set([s.lower() for s in job.get("skills_required", [])])
    resume_skills = set([s.lower() for s in resume.get("skills", [])])
    
    skill_score = 0
    matched_skills = []
    
    # If job has no explicitly parsed skills, try to find resume skills in the job description
    job_desc_lower = job.get("description", "").lower()
    
    if not job_skills and job_desc_lower:
        for r_skill in resume_skills:
            if r_skill in job_desc_lower:
                matched_skills.append(r_skill.title())
                
        # Estimate required skills based on how many resume skills were found
        # (Assuming a typical job needs ~5-8 core skills)
        if matched_skills:
            skill_score = min(100, (len(matched_skills) / max(5, len(resume_skills) * 0.5)) * 100)
        else:
            skill_score = 30 # Baseline for no apparent matches but not strictly penalized
    elif job_skills:
        for r_skill in resume_skills:
            if r_skill in job_skills:
                matched_skills.append(r_skill.title())
                
        # Jaccard-like similarity, but weighted heavily towards job requirements
        overlap = len(matched_skills)
        total_req = len(job_skills)
        if total_req > 0:
            skill_score = (overlap / total_req) * 100
        else:
            skill_score = 50 # Unspecified requirements
            
    # Cap skill score
    skill_score = min(100, max(0, skill_score))


    # 2. Experience Alignment (0-100)
    exp_score = 80 # Default okay score
    total_years = resume.get("total_years_exp", 0)
    job_exp_text = job.get("experience_required", "").lower()
    
    if job_exp_text:
        # Simple extraction of required years (e.g. "3-5 years")
        import re
        nums = re.findall(r'\d+', job_exp_text)
        if nums:
            req_years = int(nums[0])
            
            # Calculate difference
            diff = total_years - req_years
            
            if diff >= 0:
                # Has enough experience, slight penalty if massively overqualified (>10 yrs diff)
                exp_score = 100 - min(40, max(0, diff - 10) * 5)
            else:
                # Underqualified, penalty based on how far off
                exp_score = max(0, 100 - abs(diff) * 20)
                
    # Also factor in user preference experience level
    pref_level = preferences.get("experience_level", "mid")
    job_title_lower = job.get("title", "").lower()
    
    if "senior" in job_title_lower or "lead" in job_title_lower or "principal" in job_title_lower:
        if pref_level in ["entry", "junior"]:
            exp_score = min(exp_score, 40)
    elif "junior" in job_title_lower or "entry" in job_title_lower or "fresher" in job_title_lower:
        if pref_level in ["senior", "lead", "principal"]:
            exp_score = min(exp_score, 30)

            
    # 3. Location / Work Mode (0-100)
    loc_score = 50
    pref_locs = [l.lower() for l in preferences.get("locations", [])]
    pref_mode = preferences.get("work_mode", "any").lower()
    job_loc = job.get("location", "").lower()
    
    if not pref_locs and pref_mode == "any":
        loc_score = 100
    else:
        # Check work mode
        is_remote_job = "remote" in job_loc or "remote" in job_title_lower
        
        if pref_mode == "remote" and is_remote_job:
            loc_score = 100
        elif pref_mode == "onsite" and is_remote_job:
            loc_score = 20
        else:
            # Check geographical location
            for p_loc in pref_locs:
                if p_loc in job_loc:
                    loc_score = 100
                    break
            
            # If not a geographical match, but job is remote, maybe it's acceptable
            if loc_score < 100 and is_remote_job and pref_mode in ["any", "hybrid"]:
                loc_score = 80


    # 4. Salary Fit (0-100)
    salary_score = 50
    pref_min = preferences.get("salary_min", 0)
    job_salary = job.get("salary_range", "")
    
    if pref_min > 0 and job_salary:
        # Extremely basic salary extraction (just looking for numbers resembling thousands)
        import re
        nums = re.findall(r'(\d+)[kK]?', job_salary)
        
        # Heuristic: convert to thousands if looks like a full number
        vals = []
        for n in nums:
            val = int(n)
            if val > 1000:
                vals.append(val)
            elif 10 < val < 999: # probably 'k'
                vals.append(val * 1000)
                
        if vals:
            job_max = max(vals)
            if job_max >= pref_min:
                salary_score = 100
            else:
                # Penalty based on how far below minimum expectation
                percent_short = (pref_min - job_max) / pref_min
                salary_score = max(0, 100 - (percent_short * 200)) # sharp dropoff
                

    # Calculate final weighted score
    final_score = (
        (skill_score * WEIGHT_SKILL_MATCH) +
        (exp_score * WEIGHT_EXPERIENCE) +
        (loc_score * WEIGHT_LOCATION) +
        (salary_score * WEIGHT_SALARY)
    )
    
    # Round and scale to 0-100 integer
    final_score = round(final_score)
    
    job_result = job.copy()
    job_result["match_score"] = final_score
    job_result["skill_match_detail"] = matched_skills
    job_result["match_breakdown"] = {
        "skill": round(skill_score),
        "experience": round(exp_score),
        "location": round(loc_score),
        "salary": round(salary_score)
    }
    
    return job_result


def rank_jobs(jobs: list[dict], resume: dict, preferences: dict) -> list[dict]:
    """Score and sort jobs descending by match score."""
    scored_jobs = [score_job(job, resume, preferences) for job in jobs]
    # Sort descending by match score
    scored_jobs.sort(key=lambda x: x.get("match_score", 0), reverse=True)
    return scored_jobs
