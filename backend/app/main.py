from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.api import profile

from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.core.database import engine
from app.api.resume import router as resume_router
from app.api.profile import router as profile_router
from app.api.job import router as job_router
from app.api.resume_optimizer import router as resume_optimizer_router
from app.api.cover_letter import router as cover_letter_router
from app.api.application import router as applications_router
from app.api.career_agent import router as career_agent_router
from app.api.job_discovery import router as job_discovery_router
from app.api.job_recommendation import (
    router as job_recommendation_router,
)

app = FastAPI(
    title="Career Agent API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://career-agent-gilt.vercel.app",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "Career Agent API Running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.get("/database-health")
def database_health():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))

    return {
        "status": "connected",
        "database": "Supabase PostgreSQL",
    }


app.include_router(auth_router)
app.include_router(users_router)
app.include_router(profile_router)
app.include_router(resume_router)
app.include_router(job_router)
app.include_router(resume_optimizer_router)
app.include_router(cover_letter_router)
app.include_router(applications_router)
app.include_router(career_agent_router)
app.include_router(job_discovery_router)
app.include_router(job_recommendation_router)