"""
Job Assistant — SQLite Database Layer
"""

import aiosqlite
import json
from config import DB_PATH

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS resumes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    raw_text TEXT,
    skills TEXT DEFAULT '[]',
    experience TEXT DEFAULT '[]',
    education TEXT DEFAULT '[]',
    tech_stack TEXT DEFAULT '[]',
    total_years_exp REAL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS preferences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resume_id INTEGER,
    desired_role TEXT,
    locations TEXT DEFAULT '[]',
    experience_level TEXT DEFAULT 'mid',
    salary_min INTEGER DEFAULT 0,
    salary_max INTEGER DEFAULT 0,
    work_mode TEXT DEFAULT 'any',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resume_id) REFERENCES resumes(id)
);

CREATE TABLE IF NOT EXISTS jobs_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    company TEXT,
    location TEXT,
    url TEXT UNIQUE,
    source TEXT,
    description TEXT,
    skills_required TEXT DEFAULT '[]',
    experience_required TEXT,
    salary_range TEXT,
    posted_date TEXT,
    fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS saved_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_cache_id INTEGER,
    resume_id INTEGER,
    match_score REAL DEFAULT 0,
    notes TEXT DEFAULT '',
    saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_cache_id) REFERENCES jobs_cache(id),
    FOREIGN KEY (resume_id) REFERENCES resumes(id)
);
"""


async def get_db() -> aiosqlite.Connection:
    """Get an async database connection."""
    db = await aiosqlite.connect(DB_PATH)
    db.row_factory = aiosqlite.Row
    await db.execute("PRAGMA journal_mode=WAL")
    await db.execute("PRAGMA foreign_keys=ON")
    return db


async def init_db():
    """Initialize database tables."""
    db = await get_db()
    try:
        await db.executescript(SCHEMA_SQL)
        await db.commit()
        print(f"[DB] Initialized at {DB_PATH}")
    finally:
        await db.close()


# ───── Resume CRUD ─────

async def save_resume(raw_text: str, skills: list, experience: list,
                      education: list, tech_stack: list, total_years: float) -> int:
    """Save parsed resume data. Returns the resume ID."""
    db = await get_db()
    try:
        cursor = await db.execute(
            """INSERT INTO resumes (raw_text, skills, experience, education, tech_stack, total_years_exp)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (raw_text, json.dumps(skills), json.dumps(experience),
             json.dumps(education), json.dumps(tech_stack), total_years)
        )
        await db.commit()
        return cursor.lastrowid
    finally:
        await db.close()


async def get_latest_resume() -> dict | None:
    """Get the most recent resume."""
    db = await get_db()
    try:
        cursor = await db.execute(
            "SELECT * FROM resumes ORDER BY created_at DESC LIMIT 1"
        )
        row = await cursor.fetchone()
        if not row:
            return None
        return {
            "id": row["id"],
            "skills": json.loads(row["skills"]),
            "experience": json.loads(row["experience"]),
            "education": json.loads(row["education"]),
            "tech_stack": json.loads(row["tech_stack"]),
            "total_years_exp": row["total_years_exp"],
            "created_at": row["created_at"],
        }
    finally:
        await db.close()


# ───── Preferences CRUD ─────

async def save_preferences(resume_id: int, desired_role: str, locations: list,
                           experience_level: str, salary_min: int, salary_max: int,
                           work_mode: str) -> int:
    """Save user preferences. Returns the preference ID."""
    db = await get_db()
    try:
        # Delete old preferences for this resume
        await db.execute("DELETE FROM preferences WHERE resume_id = ?", (resume_id,))
        cursor = await db.execute(
            """INSERT INTO preferences (resume_id, desired_role, locations, experience_level,
               salary_min, salary_max, work_mode) VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (resume_id, desired_role, json.dumps(locations), experience_level,
             salary_min, salary_max, work_mode)
        )
        await db.commit()
        return cursor.lastrowid
    finally:
        await db.close()


async def get_preferences(resume_id: int) -> dict | None:
    """Get preferences for a resume."""
    db = await get_db()
    try:
        cursor = await db.execute(
            "SELECT * FROM preferences WHERE resume_id = ? ORDER BY created_at DESC LIMIT 1",
            (resume_id,)
        )
        row = await cursor.fetchone()
        if not row:
            return None
        return {
            "id": row["id"],
            "resume_id": row["resume_id"],
            "desired_role": row["desired_role"],
            "locations": json.loads(row["locations"]),
            "experience_level": row["experience_level"],
            "salary_min": row["salary_min"],
            "salary_max": row["salary_max"],
            "work_mode": row["work_mode"],
        }
    finally:
        await db.close()


# ───── Jobs Cache CRUD ─────

async def cache_jobs(jobs: list[dict]) -> int:
    """Cache fetched jobs. Returns count of new jobs added."""
    db = await get_db()
    added = 0
    try:
        for job in jobs:
            try:
                await db.execute(
                    """INSERT OR IGNORE INTO jobs_cache
                       (title, company, location, url, source, description,
                        skills_required, experience_required, salary_range, posted_date)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (job.get("title", ""), job.get("company", ""),
                     job.get("location", ""), job.get("url", ""),
                     job.get("source", ""), job.get("description", ""),
                     json.dumps(job.get("skills_required", [])),
                     job.get("experience_required", ""),
                     job.get("salary_range", ""),
                     job.get("posted_date", ""))
                )
                added += 1
            except Exception:
                continue
        await db.commit()
        return added
    finally:
        await db.close()


async def get_cached_jobs(hours: int = 6) -> list[dict]:
    """Get cached jobs within TTL."""
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT * FROM jobs_cache
               WHERE fetched_at > datetime('now', ?)
               ORDER BY fetched_at DESC""",
            (f"-{hours} hours",)
        )
        rows = await cursor.fetchall()
        return [
            {
                "id": r["id"], "title": r["title"], "company": r["company"],
                "location": r["location"], "url": r["url"], "source": r["source"],
                "description": r["description"],
                "skills_required": json.loads(r["skills_required"]),
                "experience_required": r["experience_required"],
                "salary_range": r["salary_range"],
                "posted_date": r["posted_date"],
            }
            for r in rows
        ]
    finally:
        await db.close()


# ───── Saved Jobs CRUD ─────

async def save_job(job_cache_id: int, resume_id: int, match_score: float, notes: str = "") -> int:
    """Save a job to favorites."""
    db = await get_db()
    try:
        cursor = await db.execute(
            """INSERT INTO saved_jobs (job_cache_id, resume_id, match_score, notes)
               VALUES (?, ?, ?, ?)""",
            (job_cache_id, resume_id, match_score, notes)
        )
        await db.commit()
        return cursor.lastrowid
    finally:
        await db.close()


async def get_saved_jobs(resume_id: int) -> list[dict]:
    """Get all saved jobs for a resume."""
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT sj.*, jc.title, jc.company, jc.location, jc.url, jc.source,
                      jc.description, jc.skills_required, jc.salary_range, jc.posted_date
               FROM saved_jobs sj
               JOIN jobs_cache jc ON sj.job_cache_id = jc.id
               WHERE sj.resume_id = ?
               ORDER BY sj.saved_at DESC""",
            (resume_id,)
        )
        rows = await cursor.fetchall()
        return [
            {
                "id": r["id"], "job_cache_id": r["job_cache_id"],
                "match_score": r["match_score"], "notes": r["notes"],
                "saved_at": r["saved_at"],
                "title": r["title"], "company": r["company"],
                "location": r["location"], "url": r["url"],
                "source": r["source"], "description": r["description"],
                "skills_required": json.loads(r["skills_required"]),
                "salary_range": r["salary_range"],
                "posted_date": r["posted_date"],
            }
            for r in rows
        ]
    finally:
        await db.close()


async def unsave_job(saved_id: int):
    """Remove a job from saved list."""
    db = await get_db()
    try:
        await db.execute("DELETE FROM saved_jobs WHERE id = ?", (saved_id,))
        await db.commit()
    finally:
        await db.close()
