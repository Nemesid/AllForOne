"""
Job Assistant — Job Scraper Orchestrator

Manages the parallel or sequential execution of all platform scrapers.
"""

from .scrapers.linkedin import LinkedInScraper
from .scrapers.indeed import IndeedScraper
from .scrapers.naukri import NaukriScraper
from .scrapers.remotive import RemotiveScraper

class JobScraperService:
    def __init__(self):
        self.scrapers = [
            LinkedInScraper(),
            IndeedScraper(),
            NaukriScraper(),
            RemotiveScraper()
        ]

    def aggregate_jobs(self, query: str, resume: dict = None, location: str = "",
                       experience_level: str = "", work_mode: str = "any") -> list[dict]:
        """Run all scrapers and aggregate the results."""
        all_jobs = []
        
        print(f"Aggregating jobs for '{query}' in '{location}'...")
        
        # Sequential execution for simplicity and politeness
        # In production, use asyncio.gather for parallel fetching
        for scraper in self.scrapers:
            try:
                # Pass resume to scraper so it can "find" relevant jobs
                jobs = scraper.search(query, location, experience_level, work_mode, resume=resume)
                all_jobs.extend(jobs)
                print(f"  -> {scraper.source_name}: found {len(jobs)} jobs")
            except Exception as e:
                print(f"  -> {scraper.source_name}: Error - {e}")
                
        return all_jobs
