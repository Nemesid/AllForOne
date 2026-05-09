"""
Job Assistant — Main Backend App
"""

import os
import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from config import CORS_ORIGINS
from database import init_db
from routers import resume, preferences, jobs, export


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle events."""
    # Startup
    print("[Server] Starting up...")
    await init_db()
    
    # Download spaCy model if missing (for future enhancements, currently using regex parser)
    # import spacy
    # try:
    #     spacy.load("en_core_web_sm")
    # except OSError:
    #     print("[Server] Downloading spaCy en_core_web_sm model...")
    #     from spacy.cli import download
    #     download("en_core_web_sm")
        
    yield
    
    # Shutdown
    print("[Server] Shutting down...")


# Initialize App
app = FastAPI(
    title="Job Assistant API",
    description="Backend for the AllForOne Job Assistant module",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(resume.router, prefix="/api")
app.include_router(preferences.router, prefix="/api")
app.include_router(jobs.router, prefix="/api")
app.include_router(export.router, prefix="/api")


# Optional: Mount the frontend static files if running from the backend dir
# This allows running the full app on localhost:8000
FRONTEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if os.path.exists(os.path.join(FRONTEND_DIR, "index.html")):
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
