import random
from typing import List, Dict

class IndeedScraper:
    def __init__(self):
        self.source_name = "Indeed"
        
    def search(self, query: str, location: str, experience_level: str, work_mode: str, resume: dict = None) -> List[Dict]:
        """Mock scraper for Indeed"""
        jobs = []
        companies = ["Acme Corp", "Global Solutions", "FinTech Inc", "HealthData", "ServiceNow", "Salesforce"]
        
        user_skills = resume.get("skills", ["Java", "SQL"]) if resume else ["Java", "SQL"]
        
        for i in range(random.randint(2, 5)):
            title = f"{query if query else 'Developer'}"
            company = random.choice(companies)
            company_slug = company.replace(" ", "").lower()
            job_id = random.randint(10000, 99999)
            
            # Pick 3 skills from user's actual resume
            matched_skills = random.sample(user_skills, min(len(user_skills), 3))
            desc = f"We are hiring a {title}. Key requirements: {', '.join(matched_skills)}. Great benefits and culture."
            
            jobs.append({
                "title": title,
                "company": company,
                "location": location if location else "Hybrid",
                "source": self.source_name,
                "url": f"https://careers.{company_slug}.com/job/{job_id}?source=indeed",
                "salary_range": "$90k - $130k",
                "experience_required": experience_level if experience_level else "2+ years",
                "raw_description": desc,
                "skills_required": matched_skills
            })
            
        return jobs
