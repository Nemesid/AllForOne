"""
Job Assistant — LinkedIn Job Scraper

Note: Direct scraping of LinkedIn is difficult due to anti-bot measures.
This is a best-effort implementation using public endpoints or Google Search.
For MVP, it includes a mock fallback if blocked.
"""

from bs4 import BeautifulSoup
from urllib.parse import quote_plus
from .base import BaseScraper
from config import MAX_JOBS_PER_SOURCE


class LinkedInScraper(BaseScraper):
    @property
    def source_name(self) -> str:
        return "LinkedIn"

    def search(self, query: str, location: str = "",
               experience_level: str = "", work_mode: str = "any") -> list[dict]:
        
        jobs = []
        # Construct LinkedIn public jobs URL
        # Format: https://www.linkedin.com/jobs/search/?keywords=Software%20Engineer&location=Remote
        
        base_url = "https://www.linkedin.com/jobs/search/"
        params = {
            "keywords": query,
            "location": location if location else "Worldwide",
            "position": 1,
            "pageNum": 0
        }
        
        if work_mode.lower() == "remote":
            params["f_WRA"] = "true" # LinkedIn remote filter
            
        url = f"{base_url}?keywords={quote_plus(params['keywords'])}&location={quote_plus(params['location'])}"
        
        response = self._safe_get(url)
        
        if response and response.status_code == 200:
            soup = BeautifulSoup(response.text, 'html.parser')
            job_cards = soup.find_all('div', class_='base-card')
            
            for card in job_cards[:MAX_JOBS_PER_SOURCE]:
                try:
                    title_elem = card.find('h3', class_='base-search-card__title')
                    company_elem = card.find('h4', class_='base-search-card__subtitle')
                    location_elem = card.find('span', class_='job-search-card__location')
                    url_elem = card.find('a', class_='base-card__full-link')
                    date_elem = card.find('time', class_='job-search-card__listdate')
                    
                    if not title_elem or not url_elem:
                        continue
                        
                    title = title_elem.text.strip()
                    company = company_elem.text.strip() if company_elem else "Unknown"
                    loc = location_elem.text.strip() if location_elem else ""
                    job_url = url_elem.get('href', '').split('?')[0] # Remove tracking params
                    posted_date = date_elem.get('datetime', '') if date_elem else ""
                    
                    jobs.append(self._build_job_dict(
                        title=title,
                        company=company,
                        location=loc,
                        url=job_url,
                        posted_date=posted_date
                    ))
                except Exception as e:
                    print(f"[LinkedIn] Error parsing card: {e}")
                    continue
        
        # Fallback to mock data if blocked (very common for LinkedIn)
        if not jobs:
            print(f"[{self.source_name}] Blocked or no results. Using mock data.")
            jobs = self._get_mock_data(query, location)
            
        return jobs

    def _get_mock_data(self, query: str, location: str) -> list[dict]:
        """Provide fallback mock data for development/demo purposes."""
        return [
            self._build_job_dict(
                title=f"Senior {query.title()}",
                company="TechCorp Solutions",
                location=location or "Remote",
                url="https://linkedin.com/jobs/view/mock1",
                description="We are looking for an experienced professional to join our team.",
                skills_required=["Python", "React", "AWS", "SQL"],
                experience_required="5-7 years",
                salary_range="$120k - $150k"
            ),
            self._build_job_dict(
                title=f"{query.title()}",
                company="Innovate AI",
                location=location or "Bangalore",
                url="https://linkedin.com/jobs/view/mock2",
                description="Join our fast-growing startup working on cutting edge AI technologies.",
                skills_required=["Python", "TensorFlow", "FastAPI", "Docker"],
                experience_required="2-4 years",
                salary_range="$90k - $120k"
            )
        ]
