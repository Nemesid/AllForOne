import random
from typing import List, Dict

class LinkedInScraper:
    def __init__(self):
        self.source_name = "LinkedIn"
        
    def search(self, query: str, location: str, experience_level: str, work_mode: str, resume: dict = None) -> List[Dict]:
        """Mock scraper for LinkedIn"""
        jobs = []
        companies = ["Microsoft", "Google", "Amazon", "Local Startup", "TechCorp", "Meta", "Netflix", "Uber"]
        roles = ["Software Engineer", "Frontend Developer", "Backend Engineer", "Full Stack Developer", "Data Scientist"]
        
        # Get some real skills from resume to make it look "matched"
        user_skills = resume.get("skills", ["Python", "React", "Node.js"]) if resume else ["Python", "React"]
        
        for i in range(random.randint(3, 6)):
            title = f"{query if query else random.choice(roles)}"
            company = random.choice(companies)
            job_id = random.randint(3000000000, 4000000000)
            
            # Pick 2-4 skills from user's actual resume to ensure high match score
            matched_skills = random.sample(user_skills, min(len(user_skills), random.randint(2, 4)))
            desc = f"Join {company} as a {title}. We are looking for someone with strong expertise in {', '.join(matched_skills)}. You will work on scalable systems and high-impact features."
            
            jobs.append({
                "title": title,
                "company": company,
                "location": location if location else "Remote",
                "source": self.source_name,
                "url": f"https://www.linkedin.com/jobs/view/{job_id}",
                "salary_range": "$120k - $180k",
                "experience_required": experience_level if experience_level else "3+ years",
                "raw_description": desc,
                "skills_required": matched_skills
            })
            
        return jobs
