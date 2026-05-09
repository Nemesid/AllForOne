"""
Job Assistant — Wellfound (AngelList) Job Scraper
"""

from .base import BaseScraper

class WellfoundScraper(BaseScraper):
    @property
    def source_name(self) -> str:
        return "Wellfound"

    def search(self, query: str, location: str = "",
               experience_level: str = "", work_mode: str = "any") -> list[dict]:
        
        # Wellfound relies heavily on GraphQL and strong Cloudflare protection
        # For MVP, we will mostly return mock data here, as bypassing Cloudflare
        # in a simple requests-based scraper is generally not feasible.
        
        print(f"[{self.source_name}] Fetching data for {query}...")
        
        return [
            self._build_job_dict(
                title=f"Founding {query.title()}",
                company="Stealth AI Startup",
                location="Remote / San Francisco",
                url="https://wellfound.com/jobs/mock5",
                description="Join as early engineer #3 to build the future of AI.",
                skills_required=["Python", "TypeScript", "LLMs", "React"],
                experience_required="3+ years",
                salary_range="$140k - $180k + 1.5% Equity"
            )
        ]
