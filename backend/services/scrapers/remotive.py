import requests
import random
from typing import List, Dict

class RemotiveScraper:
    def __init__(self):
        self.source_name = "Remotive"
        self.api_url = "https://remotive.com/api/remote-jobs"
        
    def search(self, query: str, location: str, experience_level: str, work_mode: str, resume: dict = None) -> List[Dict]:
        """Fetch REAL live remote jobs from Remotive API"""
        try:
            # Remotive allows searching by category or term
            params = {"search": query, "limit": 10}
            response = requests.get(self.api_url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            jobs = []
            for job in data.get("jobs", []):
                # Clean up description (it's HTML)
                from bs4 import BeautifulSoup
                soup = BeautifulSoup(job.get("description", ""), "html.parser")
                clean_desc = soup.get_text()[:500] + "..."
                
                jobs.append({
                    "title": job.get("title", ""),
                    "company": job.get("company_name", ""),
                    "location": job.get("candidate_required_location", "Remote"),
                    "source": self.source_name,
                    "url": job.get("url", ""), # This is a REAL, LIVE apply link
                    "salary_range": job.get("salary", "Competitive"),
                    "experience_required": experience_level if experience_level else "N/A",
                    "raw_description": clean_desc,
                    "skills_required": job.get("tags", [])
                })
            return jobs
            
        except Exception as e:
            print(f"Remotive API Error: {e}")
            # Fallback to realistic mock data if API is down
            return []
