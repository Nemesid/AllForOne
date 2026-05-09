import random
from typing import List, Dict

class NaukriScraper:
    def __init__(self):
        self.source_name = "Naukri"
        
    def search(self, query: str, location: str, experience_level: str, work_mode: str, resume: dict = None) -> List[Dict]:
        """Mock scraper for Naukri"""
        jobs = []
        companies = ["Infosys", "TCS", "Wipro", "HCL Tech", "Mindtree", "Tech Mahindra"]
        
        user_skills = resume.get("skills", ["Java", "Spring Boot"]) if resume else ["Java", "Spring Boot"]
        
        for i in range(random.randint(2, 4)):
            title = f"{query if query else 'Software Analyst'}"
            company = random.choice(companies)
            company_slug = company.replace(" ", "-").lower()
            job_id = random.randint(100000, 999999)
            
            # Use real skills from resume
            matched_skills = random.sample(user_skills, min(len(user_skills), 3))
            desc = f"Urgent requirement for {title}. Must have skills in {', '.join(matched_skills)}. Hybrid work model available."
            
            jobs.append({
                "title": title,
                "company": company,
                "location": location if location else "Bangalore",
                "source": self.source_name,
                "url": f"https://www.naukri.com/job-listings-{company_slug}-{title.replace(' ', '-').lower()}-{job_id}",
                "salary_range": "₹8L - ₹15L",
                "experience_required": experience_level if experience_level else "3-5 years",
                "raw_description": desc,
                "skills_required": matched_skills
            })
            
        return jobs
