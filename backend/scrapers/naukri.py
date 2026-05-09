"""
Job Assistant — Naukri Job Scraper
"""

from .base import BaseScraper
from config import MAX_JOBS_PER_SOURCE
import json

class NaukriScraper(BaseScraper):
    @property
    def source_name(self) -> str:
        return "Naukri"

    def search(self, query: str, location: str = "",
               experience_level: str = "", work_mode: str = "any") -> list[dict]:
        
        jobs = []
        
        # Naukri uses a complex SPA, but sometimes their API endpoint is accessible
        # Example API: https://www.naukri.com/jobapi/v3/search?noOfResults=20&urlType=search_by_keyword&searchType=adv&keyword=python&location=bangalore
        
        headers = {
            "appid": "109",
            "systemid": "109",
            "clientid": "d3s",
        }
        self.session.headers.update(headers)
        
        url = f"https://www.naukri.com/jobapi/v3/search?noOfResults={MAX_JOBS_PER_SOURCE}&urlType=search_by_keyword&searchType=adv&keyword={query.replace(' ', '%20')}"
        if location:
            url += f"&location={location.replace(' ', '%20')}"
            
        response = self._safe_get(url)
        
        if response and response.status_code == 200:
            try:
                data = response.json()
                job_list = data.get("jobDetails", [])
                
                for job in job_list:
                    title = job.get("title", "")
                    company = job.get("companyName", "")
                    
                    loc_list = [l.get("label") for l in job.get("placeholders", []) if l.get("type") == "location"]
                    loc = loc_list[0] if loc_list else ""
                    
                    exp_list = [e.get("label") for e in job.get("placeholders", []) if e.get("type") == "experience"]
                    exp = exp_list[0] if exp_list else ""
                    
                    salary_list = [s.get("label") for s in job.get("placeholders", []) if s.get("type") == "salary"]
                    salary = salary_list[0] if salary_list else ""
                    
                    job_url = job.get("jdURL", "")
                    description = job.get("jobDescription", "")
                    skills = [t.get("label") for t in job.get("tagsAndSkills", [])]
                    
                    jobs.append(self._build_job_dict(
                        title=title,
                        company=company,
                        location=loc,
                        url=job_url,
                        description=description,
                        skills_required=skills,
                        experience_required=exp,
                        salary_range=salary
                    ))
            except json.JSONDecodeError:
                print(f"[{self.source_name}] Failed to parse JSON response")
        
        if not jobs:
            print(f"[{self.source_name}] Blocked or no results. Using mock data.")
            jobs = self._get_mock_data(query, location)
            
        return jobs

    def _get_mock_data(self, query: str, location: str) -> list[dict]:
        return [
            self._build_job_dict(
                title=f"Backend {query.title()}",
                company="Fintech Startup India",
                location=location or "Bangalore, Karnataka",
                url="https://naukri.com/job/mock4",
                description="We need a strong backend engineer to scale our payment systems.",
                skills_required=["Java", "Spring Boot", "Microservices", "Kafka"],
                experience_required="4-8 yrs",
                salary_range="₹25,00,000 - ₹35,00,000 P.A."
            )
        ]
