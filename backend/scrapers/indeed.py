"""
Job Assistant — Indeed Job Scraper

Uses basic HTML scraping.
"""

from bs4 import BeautifulSoup
from urllib.parse import quote_plus
from .base import BaseScraper
from config import MAX_JOBS_PER_SOURCE

class IndeedScraper(BaseScraper):
    @property
    def source_name(self) -> str:
        return "Indeed"

    def search(self, query: str, location: str = "",
               experience_level: str = "", work_mode: str = "any") -> list[dict]:
        
        jobs = []
        # Indeed URL format: https://www.indeed.com/jobs?q=software+engineer&l=remote
        
        base_url = "https://www.indeed.com/jobs"
        params = {"q": query}
        if location:
            params["l"] = location
        if work_mode.lower() == "remote":
            params["sc"] = "0kf:attr(DSQF7);" # Indeed's weird remote filter param
            
        response = self._safe_get(base_url, params=params)
        
        if response and response.status_code == 200:
            soup = BeautifulSoup(response.text, 'html.parser')
            # Indeed's class names change frequently, this is a best-effort based on common structures
            job_cards = soup.find_all('div', class_='job_seen_beacon')
            
            for card in job_cards[:MAX_JOBS_PER_SOURCE]:
                try:
                    title_elem = card.find('h2', class_='jobTitle')
                    company_elem = card.find('span', class_='companyName') or card.find('span', attrs={'data-testid': 'company-name'})
                    location_elem = card.find('div', class_='companyLocation') or card.find('div', attrs={'data-testid': 'text-location'})
                    url_elem = card.find('a', class_='jcs-JobTitle')
                    snippet_elem = card.find('div', class_='job-snippet')
                    
                    if not title_elem or not url_elem:
                        continue
                        
                    title = title_elem.text.strip()
                    company = company_elem.text.strip() if company_elem else "Unknown"
                    loc = location_elem.text.strip() if location_elem else ""
                    # Indeed uses relative URLs
                    job_url = "https://www.indeed.com" + url_elem.get('href', '')
                    description = snippet_elem.text.strip() if snippet_elem else ""
                    
                    jobs.append(self._build_job_dict(
                        title=title,
                        company=company,
                        location=loc,
                        url=job_url,
                        description=description
                    ))
                except Exception as e:
                    print(f"[Indeed] Error parsing card: {e}")
                    continue
        
        # Fallback to mock data if blocked (Cloudflare often blocks Indeed scraping)
        if not jobs:
            print(f"[{self.source_name}] Blocked or no results. Using mock data.")
            jobs = self._get_mock_data(query, location)
            
        return jobs

    def _get_mock_data(self, query: str, location: str) -> list[dict]:
        return [
            self._build_job_dict(
                title=f"Full Stack {query.title()}",
                company="Global Tech Enterprise",
                location=location or "Remote",
                url="https://indeed.com/viewjob?mock3",
                description="Looking for a full stack developer familiar with React and Node.js.",
                skills_required=["JavaScript", "React", "Node.js", "MongoDB"],
                experience_required="3+ years",
                salary_range="$100k - $130k"
            )
        ]
