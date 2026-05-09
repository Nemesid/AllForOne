"""
Job Assistant — ATS Analyzer Service
"""

import json
import requests
from typing import Dict

class ATSAnalyzer:
    def __init__(self):
        # Curated list of high-value industry keywords for scoring
        self.keywords = [
            "agile", "scrum", "cloud", "aws", "azure", "docker", "kubernetes",
            "ci/cd", "rest api", "microservices", "unit testing", "git",
            "leadership", "project management", "optimization", "scalability",
            "system design", "distributed systems", "machine learning", "data structures"
        ]

    def calculate_score(self, resume_data: Dict) -> Dict:
        """
        Calculate a strict, professional ATS optimization score (0-100).
        """
        score = 0
        breakdown = {}
        feedback = []

        # 1. Formatting & Metadata (Max 20)
        # Check for length and potential parsing issues
        raw_text = resume_data.get("raw_text", "")
        word_count = len(raw_text.split())
        
        meta_score = 0
        if 300 <= word_count <= 1000:
            meta_score = 20
        elif 100 <= word_count < 300:
            meta_score = 10
            feedback.append("Resume is too short. Add more details to your experience.")
        else:
            meta_score = 10
            feedback.append("Resume might be too long. Aim for 1-2 pages (approx 500-800 words).")
        
        score += meta_score
        breakdown["formatting"] = meta_score

        # 2. Section Depth (Max 30)
        # Instead of just existing, check the CONTENT depth
        skills = resume_data.get("skills", [])
        experience = resume_data.get("experience", [])
        
        depth_score = 0
        if len(skills) >= 12: depth_score += 15
        elif len(skills) >= 5: depth_score += 8
        else: feedback.append("List more specific technical skills (aim for 10-15).")
        
        if len(experience) >= 3: depth_score += 15
        elif len(experience) >= 1: depth_score += 8
        else: feedback.append("Add more detailed professional experience.")
        
        score += depth_score
        breakdown["completeness"] = depth_score

        # 3. Industry Keyword Density (Max 30)
        # Strict checking against a larger set of keywords
        raw_text_lower = raw_text.lower()
        keyword_hits = 0
        for kw in self.keywords:
            if kw in raw_text_lower:
                keyword_hits += 1
        
        # Much stricter curve: 10+ hits for full points
        kw_score = min(30, (keyword_hits / 10) * 30)
        if kw_score < 15:
            feedback.append("Increase keyword density (e.g., Agile, Cloud, System Design, Unit Testing).")
        
        score += kw_score
        breakdown["keywords"] = round(kw_score)

        # 4. Impact & Action Verbs (Max 20)
        action_verbs = ["led", "developed", "managed", "increased", "reduced", "designed", "built", "implemented", "optimized"]
        verb_hits = sum(1 for v in action_verbs if v in raw_text_lower)
        verb_score = min(20, (verb_hits / 5) * 20)
        
        if verb_score < 10:
            feedback.append("Use more strong action verbs (Led, Developed, Optimized).")
            
        score += verb_score
        breakdown["impact"] = round(verb_score)

        return {
            "score": round(score),
            "breakdown": breakdown,
            "feedback": feedback if feedback else ["Resume is well-optimized!"]
        }

    def score_with_ai(self, resume_data: Dict, api_key: str) -> Dict:
        """
        Use Google Gemini API for professional ATS analysis.
        """
        if not api_key:
            return self.calculate_score(resume_data)

        prompt = f"""
        Act as a professional ATS (Applicant Tracking System) and Senior Tech Recruiter. 
        Be BRUTALLY HONEST and CRITICAL. Most resumes should score between 40-70. 
        A score of 95+ should only be for a perfect, world-class resume.

        Analyze the following resume data and provide a strict ATS optimization score (0-100) 
        and specific, actionable feedback for improvement.

        RESUME DATA:
        Skills: {resume_data.get('skills')}
        Experience: {resume_data.get('experience')}
        Tech Stack: {resume_data.get('tech_stack')}
        Total Years: {resume_data.get('total_years_exp')}
        
        RAW TEXT CONTENT:
        {resume_data.get('raw_text')[:4000]}

        Evaluation Criteria:
        1. Formatting: Is it machine-readable? Is the length appropriate?
        2. Skill Density: Are there enough relevant tech skills?
        3. Impact: Does it use action verbs and quantifiable metrics?
        4. Keywords: Does it contain industry-standard terminology?

        Return ONLY a JSON object with the following structure:
        {{
            "score": number,
            "breakdown": {{
                "completeness": number,
                "tech_stack": number,
                "experience": number,
                "keywords": number
            }},
            "feedback": ["concise point 1", "concise point 2", ...]
        }}
        """

        try:
            # Try multiple flash models for stability
            models = ["gemini-2.0-flash", "gemini-1.5-flash"]
            for model in models:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
                payload = {
                    "contents": [{
                        "parts": [{"text": prompt}]
                    }]
                }
                res = requests.post(url, json=payload, timeout=15)
                if res.status_code == 200:
                    data = res.json()
                    text = data['candidates'][0]['content']['parts'][0]['text']
                    
                    # Clean the JSON output (sometimes AI adds markdown blocks)
                    if "```json" in text:
                        text = text.split("```json")[1].split("```")[0].strip()
                    elif "```" in text:
                        text = text.split("```")[1].split("```")[0].strip()
                    
                    return json.loads(text)
                elif res.status_code == 429:
                    continue
                else:
                    break
            
            # If AI fails, fallback to heuristic
            return self.calculate_score(resume_data)
            
        except Exception as e:
            print(f"AI ATS Error: {e}")
            return self.calculate_score(resume_data)
