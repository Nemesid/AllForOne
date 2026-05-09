"""
Job Assistant — Base Scraper Interface

All platform scrapers inherit from this abstract class.
"""

import time
import random
import requests
from abc import ABC, abstractmethod
from typing import Optional
from config import USER_AGENTS, SCRAPE_DELAY_SECONDS, REQUEST_TIMEOUT, MAX_JOBS_PER_SOURCE


class BaseScraper(ABC):
    """Abstract base class for job scrapers."""

    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": random.choice(USER_AGENTS),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        })
        self.last_request_time = 0

    @property
    @abstractmethod
    def source_name(self) -> str:
        """Name of the job source (e.g., 'LinkedIn', 'Indeed')."""
        pass

    @abstractmethod
    def search(self, query: str, location: str = "",
               experience_level: str = "", work_mode: str = "any") -> list[dict]:
        """
        Search for jobs on this platform.
        Returns list of job dicts with keys:
            title, company, location, url, source, description,
            skills_required, experience_required, salary_range, posted_date
        """
        pass

    def _polite_delay(self):
        """Ensure minimum delay between requests."""
        elapsed = time.time() - self.last_request_time
        if elapsed < SCRAPE_DELAY_SECONDS:
            time.sleep(SCRAPE_DELAY_SECONDS - elapsed)
        self.last_request_time = time.time()

    def _rotate_user_agent(self):
        """Rotate the user agent for this session."""
        self.session.headers["User-Agent"] = random.choice(USER_AGENTS)

    def _safe_get(self, url: str, params: dict = None) -> Optional[requests.Response]:
        """Make a GET request with error handling and rate limiting."""
        self._polite_delay()
        self._rotate_user_agent()
        try:
            response = self.session.get(url, params=params, timeout=REQUEST_TIMEOUT)
            response.raise_for_status()
            return response
        except requests.RequestException as e:
            print(f"[{self.source_name}] Request failed for {url}: {e}")
            return None

    def _build_job_dict(self, title: str, company: str = "", location: str = "",
                        url: str = "", description: str = "",
                        skills_required: list = None, experience_required: str = "",
                        salary_range: str = "", posted_date: str = "") -> dict:
        """Build a standardized job dictionary."""
        return {
            "title": title.strip(),
            "company": company.strip(),
            "location": location.strip(),
            "url": url.strip(),
            "source": self.source_name,
            "description": description.strip()[:2000],  # Limit description length
            "skills_required": skills_required or [],
            "experience_required": experience_required.strip(),
            "salary_range": salary_range.strip(),
            "posted_date": posted_date.strip(),
        }
