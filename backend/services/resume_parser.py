"""
Job Assistant — Resume Parser Service

Extracts structured data from PDF/DOCX resumes:
- Skills (matched against curated tech skills list)
- Experience (job titles, companies, durations)
- Education (degrees, institutions)
- Tech stack (languages, frameworks, tools)
"""

import re
import os
from typing import Optional

# PDF extraction (Pure Python, no C++ build tools needed)
try:
    from pypdf import PdfReader
    HAS_PYPDF = True
except ImportError:
    HAS_PYPDF = False

# DOCX extraction
try:
    from docx import Document as DocxDocument
    HAS_DOCX = True
except ImportError:
    HAS_DOCX = False

from config import TECH_SKILLS, DEGREE_PATTERNS


def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from a PDF file using pypdf."""
    if not HAS_PYPDF:
        raise ImportError("pypdf is required for PDF parsing. Install: pip install pypdf")

    text = ""
    reader = PdfReader(file_path)
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text.strip()


def extract_text_from_docx(file_path: str) -> str:
    """Extract text from a DOCX file."""
    if not HAS_DOCX:
        raise ImportError("python-docx is required for DOCX parsing. Install: pip install python-docx")

    doc = DocxDocument(file_path)
    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
    return "\n".join(paragraphs)


def extract_text(file_path: str) -> str:
    """Extract text from a resume file (PDF or DOCX)."""
    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_path)
    elif ext in (".docx", ".doc"):
        return extract_text_from_docx(file_path)
    else:
        raise ValueError(f"Unsupported file format: {ext}. Use PDF or DOCX.")


def extract_skills(text: str) -> list[str]:
    """Extract technical skills from resume text by matching against curated list."""
    text_lower = text.lower()
    found_skills = set()

    for skill in TECH_SKILLS:
        # Use word boundary matching for short skills to avoid false positives
        if len(skill) <= 2:
            # For very short skills like "c", "r", "go" — require word boundaries
            pattern = r'\b' + re.escape(skill) + r'\b'
            if re.search(pattern, text_lower):
                found_skills.add(skill)
        else:
            if skill in text_lower:
                found_skills.add(skill)

    # Normalize and deduplicate (e.g., "react.js" and "reactjs" → "React")
    normalized = set()
    skill_aliases = {
        "reactjs": "React", "react.js": "React", "react": "React",
        "vuejs": "Vue", "vue.js": "Vue", "vue": "Vue",
        "angularjs": "Angular", "angular": "Angular",
        "nodejs": "Node.js", "node.js": "Node.js",
        "nextjs": "Next.js", "next.js": "Next.js",
        "nuxtjs": "Nuxt.js", "nuxt.js": "Nuxt.js",
        "express.js": "Express", "express": "Express",
        "golang": "Go", "go": "Go",
        "postgresql": "PostgreSQL", "postgres": "PostgreSQL",
        "mongodb": "MongoDB",
        "tailwindcss": "Tailwind CSS", "tailwind": "Tailwind CSS",
        "typescript": "TypeScript", "javascript": "JavaScript",
        "python": "Python", "java": "Java",
        "c++": "C++", "c#": "C#", "c": "C",
        "html5": "HTML", "html": "HTML",
        "css3": "CSS", "css": "CSS",
        "sass": "Sass", "scss": "Sass",
        "aws": "AWS", "amazon web services": "AWS",
        "gcp": "GCP", "google cloud": "GCP",
        "azure": "Azure",
        "docker": "Docker", "kubernetes": "Kubernetes", "k8s": "Kubernetes",
        "springboot": "Spring Boot", "spring boot": "Spring Boot",
        "ruby on rails": "Ruby on Rails", "rails": "Ruby on Rails",
        "sklearn": "scikit-learn", "scikit-learn": "scikit-learn",
        "tensorflow": "TensorFlow", "pytorch": "PyTorch",
        "fastapi": "FastAPI", "flask": "Flask", "django": "Django",
    }

    for skill in found_skills:
        normalized_name = skill_aliases.get(skill, skill.title())
        normalized.add(normalized_name)

    return sorted(list(normalized))


def extract_experience(text: str) -> tuple[list[dict], float]:
    """
    Extract work experience entries and calculate total years.
    Returns (experience_list, total_years).
    """
    experiences = []

    # Pattern: "Role at/- Company" or "Company | Role" etc.
    lines = text.split("\n")
    date_pattern = re.compile(
        r'((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4}|'
        r'\d{1,2}/\d{4}|'
        r'\d{4})\s*[-–—to]+\s*'
        r'((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4}|'
        r'\d{1,2}/\d{4}|'
        r'\d{4}|present|current|now)',
        re.IGNORECASE
    )

    # Common job title keywords
    title_keywords = [
        "engineer", "developer", "architect", "manager", "lead", "director",
        "analyst", "consultant", "designer", "intern", "trainee", "associate",
        "specialist", "coordinator", "administrator", "devops", "scientist",
        "researcher", "professor", "instructor", "full stack", "frontend",
        "backend", "software", "data", "product", "project", "technical",
        "senior", "junior", "principal", "staff", "head of", "vp",
    ]

    total_months = 0
    current_exp = {}

    for i, line in enumerate(lines):
        line_stripped = line.strip()
        if not line_stripped:
            continue

        # Check for date ranges
        date_match = date_pattern.search(line_stripped.lower())
        if date_match:
            start_str = date_match.group(1)
            end_str = date_match.group(2)

            # Parse years
            start_year = _extract_year(start_str)
            end_year = _extract_year(end_str) if end_str.lower() not in ("present", "current", "now") else 2026

            if start_year and end_year and end_year >= start_year:
                duration_years = end_year - start_year
                if duration_years == 0:
                    duration_years = 0.5  # At least half a year
                total_months += int(duration_years * 12)

                # Try to find the job title (look at current line and adjacent lines)
                title = _find_job_title(lines, i, title_keywords)

                experiences.append({
                    "title": title or "Unknown Role",
                    "duration": f"{start_str} - {end_str}",
                    "years": round(duration_years, 1),
                })

    # Also try to find total experience mentioned directly
    total_exp_pattern = re.compile(
        r'(\d+\.?\d*)\+?\s*(?:years?|yrs?)\s*(?:of)?\s*(?:experience|exp)',
        re.IGNORECASE
    )
    match = total_exp_pattern.search(text)
    direct_years = float(match.group(1)) if match else 0

    calculated_years = round(total_months / 12, 1)
    total_years = max(calculated_years, direct_years)

    return experiences, total_years


def _extract_year(date_str: str) -> Optional[int]:
    """Extract year from a date string."""
    year_match = re.search(r'(\d{4})', date_str)
    if year_match:
        year = int(year_match.group(1))
        if 1990 <= year <= 2030:
            return year
    return None


def _find_job_title(lines: list[str], date_line_idx: int, title_keywords: list[str]) -> str:
    """Try to find a job title near a date line."""
    # Check current line, then 1-2 lines above
    for offset in [0, -1, -2, 1]:
        idx = date_line_idx + offset
        if 0 <= idx < len(lines):
            line = lines[idx].strip()
            line_lower = line.lower()
            for keyword in title_keywords:
                if keyword in line_lower:
                    # Clean up the line — remove dates
                    cleaned = re.sub(r'\d{4}\s*[-–—to]+\s*\d{4}|present|current', '', line, flags=re.IGNORECASE)
                    cleaned = re.sub(r'[|•·]', ' ', cleaned).strip()
                    if len(cleaned) > 5:
                        return cleaned[:80]
    return ""


def extract_education(text: str) -> list[dict]:
    """Extract education entries (degrees, institutions)."""
    education = []
    text_lower = text.lower()

    # Known institutions pattern
    institution_keywords = [
        "university", "institute", "college", "school", "academy",
        "iit", "nit", "iiit", "bits", "vit", "srm", "mit", "stanford",
    ]

    for degree_pattern in DEGREE_PATTERNS:
        if degree_pattern.lower() in text_lower:
            # Find the line containing this degree
            for line in text.split("\n"):
                if degree_pattern.lower() in line.lower():
                    # Try to extract institution
                    institution = ""
                    for inst_keyword in institution_keywords:
                        if inst_keyword in line.lower():
                            institution = line.strip()
                            break

                    # If no institution on same line, check next/prev lines
                    if not institution:
                        lines = text.split("\n")
                        for i, l in enumerate(lines):
                            if degree_pattern.lower() in l.lower():
                                for offset in [1, -1, 2]:
                                    idx = i + offset
                                    if 0 <= idx < len(lines):
                                        for inst_keyword in institution_keywords:
                                            if inst_keyword in lines[idx].lower():
                                                institution = lines[idx].strip()
                                                break
                                break

                    education.append({
                        "degree": degree_pattern.upper() if len(degree_pattern) <= 5 else degree_pattern.title(),
                        "institution": institution or "Not specified",
                        "raw": line.strip()[:100],
                    })
                    break  # Only take first occurrence of each degree

    # Deduplicate by degree
    seen = set()
    unique = []
    for edu in education:
        key = edu["degree"].lower()
        if key not in seen:
            seen.add(key)
            unique.append(edu)

    return unique


def extract_tech_stack(skills: list[str]) -> list[str]:
    """
    Categorize extracted skills into tech stack categories.
    Returns a concise tech stack summary.
    """
    categories = {
        "Languages": ["Python", "Java", "JavaScript", "TypeScript", "C++", "C#", "C", "Go", "Rust", "Ruby", "PHP", "Swift", "Kotlin", "Scala", "R", "Dart"],
        "Frontend": ["React", "Angular", "Vue", "Svelte", "Next.js", "HTML", "CSS", "Sass", "Tailwind CSS", "Bootstrap"],
        "Backend": ["Node.js", "Express", "FastAPI", "Flask", "Django", "Spring Boot", "Ruby on Rails", ".Net", "NestJS"],
        "Databases": ["PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "Firebase", "Elasticsearch", "DynamoDB"],
        "Cloud & DevOps": ["AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "Jenkins", "GitHub Actions"],
        "Data & ML": ["TensorFlow", "PyTorch", "scikit-learn", "Pandas", "NumPy", "Spark", "Kafka"],
    }

    tech_stack = []
    for category, keywords in categories.items():
        matched = [s for s in skills if s in keywords]
        if matched:
            tech_stack.append(f"{category}: {', '.join(matched)}")

    return tech_stack


def parse_resume(file_path: str) -> dict:
    """
    Full resume parsing pipeline.
    Returns structured resume data.
    """
    # 1. Extract raw text
    raw_text = extract_text(file_path)

    if not raw_text or len(raw_text.strip()) < 50:
        raise ValueError("Could not extract meaningful text from the resume. Ensure the file is not image-only.")

    # 2. Extract skills
    skills = extract_skills(raw_text)

    # 3. Extract experience
    experience, total_years = extract_experience(raw_text)

    # 4. Extract education
    education = extract_education(raw_text)

    # 5. Build tech stack summary
    tech_stack = extract_tech_stack(skills)

    return {
        "raw_text": raw_text,
        "skills": skills,
        "experience": experience,
        "education": education,
        "tech_stack": tech_stack,
        "total_years_exp": total_years,
    }
