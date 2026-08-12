# 🤖 Career Agent

### AI-Powered Career Intelligence & Job Application Assistant

Career Agent is a full-stack AI-powered career platform designed to help job seekers understand job opportunities, analyze resume compatibility, identify skill gaps, optimize resumes for specific roles, and manage their career applications from one workspace.

🌐 **Live Application:**  
https://career-agent-gilt.vercel.app/

📦 **GitHub Repository:**  
https://github.com/1616piyu/career-agent

🚀 **Backend API:**  
https://career-agent-api-l742.onrender.com/

📚 **API Documentation:**  
https://career-agent-api-l742.onrender.com/docs

---

## ✨ Features

### 🔐 Authentication

- User registration
- Secure login
- JWT-based authentication
- Protected API endpoints
- Persistent authenticated sessions

### 📄 Resume Intelligence

- Upload and process resumes
- PDF resume parsing
- Structured resume data extraction
- Resume information management
- Resume history

### 🎯 ATS Resume Analysis

- Job-specific ATS compatibility scoring
- Resume vs Job Description analysis
- Keyword and skill matching
- Strength identification
- Missing skill identification
- Improvement recommendations

### 💼 Job Intelligence

- Job opportunity management
- Job analysis
- Job recommendations
- Role compatibility analysis
- Career-focused insights

### 🧠 Career Intelligence

Career Agent analyzes the relationship between:

```text
Resume
   ↓
Skills & Experience
   ↓
Job Description
   ↓
Role Requirements
   ↓
ATS Analysis
   ↓
Skill Gaps
   ↓
Career Recommendations

📑 Resume Optimization

Generate optimized resumes based on a specific job description while preserving the candidate's actual experience and skills.

✉️ Cover Letter Generation

Create job-specific cover letters based on:

Candidate profile
Resume information
Job description
Target role
📊 Application Tracking

Track job applications and maintain application-related information from a centralized workspace.

🏗️ System Architecture
                         ┌──────────────────────────┐
                         │        User              │
                         │    Web Browser           │
                         └────────────┬─────────────┘
                                      │
                                      ▼
                         ┌──────────────────────────┐
                         │        Vercel            │
                         │   React + Vite Frontend  │
                         └────────────┬─────────────┘
                                      │
                                HTTPS / REST
                                      │
                                      ▼
                         ┌──────────────────────────┐
                         │         Render            │
                         │     FastAPI Backend       │
                         └────────────┬─────────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
                    ▼                 ▼                 ▼
              Authentication    Resume Engine     Job Intelligence
                    │                 │                 │
                    └─────────────────┼─────────────────┘
                                      │
                                      ▼
                         ┌──────────────────────────┐
                         │        Supabase           │
                         │     PostgreSQL Database   │
                         └──────────────────────────┘
🧰 Tech Stack
Frontend
React
TypeScript
Vite
React Router
Axios
Tailwind CSS
Lucide React
Backend
Python
FastAPI
Uvicorn
SQLAlchemy
Pydantic
Alembic
JWT Authentication
Python-JOSE
AI / NLP
Mistral AI
Resume analysis
Job description analysis
ATS scoring
Career intelligence
Document Processing
PyMuPDF
python-docx
ReportLab
PDF generation
Resume parsing
Database
PostgreSQL
Supabase
SQLAlchemy
Alembic migrations
Deployment
Vercel — Frontend
Render — Backend
Supabase — PostgreSQL
📁 Project Structure
career-agent/
│
├── backend/
│   ├── alembic/
│   │   └── versions/
│   │
│   ├── app/
│   │   ├── api/
│   │   │   ├── application.py
│   │   │   ├── auth.py
│   │   │   ├── career_agent.py
│   │   │   ├── cover_letter.py
│   │   │   ├── job.py
│   │   │   ├── job_discovery.py
│   │   │   ├── job_recommendation.py
│   │   │   ├── profile.py
│   │   │   ├── resume.py
│   │   │   ├── resume_optimizer.py
│   │   │   └── users.py
│   │   │
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   │
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── .gitignore
├── package.json
└── README.md
🔄 Core Workflow
1. User Authentication
Register / Login
       ↓
FastAPI Authentication
       ↓
JWT Access Token
       ↓
Authenticated Workspace
2. Resume Analysis
Resume PDF
    ↓
PyMuPDF
    ↓
Text Extraction
    ↓
Resume Parser
    ↓
Structured Resume Data
    ↓
Database
3. Job Analysis
Job Description
       ↓
Job Analysis
       ↓
Required Skills
       ↓
Experience Requirements
       ↓
Role Requirements
4. ATS Analysis
Resume + Job Description
          ↓
     ATS Analysis
          ↓
 ┌────────┼────────┐
 ↓        ↓        ↓
Skills  Keywords  Experience
 ↓        ↓        ↓
 └────────┼────────┘
          ↓
      ATS Score
          ↓
 Recommendations
5. Resume Optimization
Original Resume
       +
Job Description
       ↓
Resume Optimization
       ↓
Role-Specific Resume
       ↓
PDF / DOCX Output
🔌 API

The backend exposes REST APIs for:

Area	Endpoint Examples
Authentication	/auth/register
Authentication	/auth/login
User	/users/me
Profile	/profile/me
Jobs	/jobs
Resume	/resume/me
Parsed Resume	/resume/parsed
ATS Analysis	/resume/ats-score/{resume_id}
Health	/health
Database	/database-health

Interactive API documentation:

👉 https://career-agent-api-l742.onrender.com/docs

🚀 Local Development
Backend
cd backend

python -m venv venv
Windows
.\venv\Scripts\activate

Install dependencies:

pip install -r requirements.txt

Run the API:

uvicorn app.main:app --reload

Backend:

http://127.0.0.1:8000

Swagger:

http://127.0.0.1:8000/docs
Frontend

Open another terminal:

cd frontend

Install dependencies:

npm install

Create:

frontend/.env

Add:

VITE_API_URL=http://127.0.0.1:8000

Run:

npm run dev

Frontend:

http://localhost:5173
🔐 Environment Variables

Never commit real secrets to GitHub.

Example:

DATABASE_URL=your_database_url
SECRET_KEY=your_secret_key
MISTRAL_API_KEY=your_mistral_api_key
VITE_API_URL=your_backend_url

For production:

Frontend → Vercel Environment Variables
Backend  → Render Environment Variables
Database → Supabase
🌐 Production Deployment
Frontend

Deployed using:

Vercel

Live:

https://career-agent-gilt.vercel.app/

Backend

Deployed using:

Render

API:

https://career-agent-api-l742.onrender.com/

Database

Hosted using:

Supabase PostgreSQL

The backend connects to PostgreSQL using SQLAlchemy and psycopg.

🧪 Production Verification

The production system has been tested end-to-end.

Verified:
✅ User login
✅ Authentication token generation
✅ Dashboard access
✅ User profile retrieval
✅ Job retrieval
✅ Resume retrieval
✅ ATS score generation
✅ Vercel → Render communication
✅ Render → Supabase PostgreSQL communication
✅ CORS configuration
✅ Production API health

Example production flow:

Vercel
   ↓
Render API
   ↓
Authentication
   ↓
Supabase PostgreSQL
   ↓
Career Intelligence Services
   ↓
Response
   ↓
Vercel
🎯 Why I Built This

Job seekers often use multiple disconnected tools for:

Resume creation
ATS checking
Job analysis
Skill-gap identification
Cover letters
Application tracking

Career Agent brings these workflows together into a single career intelligence platform.

The goal is to move from:

Find Job
   ↓
Modify Resume Manually
   ↓
Check ATS
   ↓
Write Cover Letter
   ↓
Track Application

to:

                 Career Agent
                      │
        ┌─────────────┼─────────────┐
        ↓             ↓             ↓
      Resume        Jobs        Profile
        │             │             │
        └─────────────┼─────────────┘
                      ↓
               Career Analysis
                      ↓
               ATS Optimization
                      ↓
             Stronger Application
📈 Project Status

Phase 1 — Completed ✅

Current capabilities include:

Authentication
User profiles
Resume management
Resume parsing
ATS scoring
Job management
Job analysis
Resume optimization
Cover letter generation
Application management
Production deployment
Deployment Status
Component	Status
React Frontend	🟢 Live
FastAPI Backend	🟢 Live
PostgreSQL Database	🟢 Connected
Authentication	🟢 Working
Resume Processing	🟢 Working
ATS Analysis	🟢 Working
Production API	🟢 Healthy
🔮 Future Improvements

Planned improvements include:

AI-powered job discovery
Better job recommendation ranking
Automated job matching
Advanced career-gap analysis
Application dashboard improvements
More intelligent resume optimization
Interview preparation
Career roadmap generation
Job application workflow automation
Additional AI providers
Production monitoring and analytics
👨‍💻 Author

Piyush Pratap Singh

BE — Artificial Intelligence & Machine Learning

GitHub:
https://github.com/1616piyu

LinkedIn:
https://www.linkedin.com/in/piyush-pratap-singh-22995029/

⭐ Project

If you find this project interesting, consider giving the repository a ⭐.

Repository:

https://github.com/1616piyu/career-agent

📄 License

This project is currently maintained as a personal portfolio and learning project.


## 3. I would also add these files

Don't stop at `README.md`. For a serious GitHub portfolio, make the root look like:

```text
career-agent/
│
├── README.md
├── LICENSE
├── .gitignore
├── .env.example
│
├── backend/
│   ├── README.md
│   ├── requirements.txt
│   └── ...
│
└── frontend/
    ├── README.md
    ├── package.json
    └── ...
backend/README.md

Keep it short:

# Career Agent Backend

FastAPI backend for the Career Agent platform.

## Stack

- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- Supabase
- Alembic
- JWT Authentication
- PyMuPDF
- ReportLab
- Mistral AI

## Run Locally

```bash
cd backend

python -m venv venv

Windows:

.\venv\Scripts\activate

Install:

pip install -r requirements.txt

Run:

uvicorn app.main:app --reload

API:

http://127.0.0.1:8000

Swagger:

http://127.0.0.1:8000/docs


### `frontend/README.md`

```markdown
# Career Agent Frontend

React + TypeScript frontend for Career Agent.

## Stack

- React
- TypeScript
- Vite
- Axios
- React Router
- Tailwind CSS
- Lucide React

## Run Locally

```bash
cd frontend
npm install
npm run dev

Create .env:

VITE_API_URL=http://127.0.0.1:8000

Production:

VITE_API_URL=https://career-agent-api-l742.onrender.com
Build
npm run build
Production

https://career-agent-gilt.vercel.app/


## 4. Add `.env.example`

This is **very important**.

Create:

```text
.env.example

with:

DATABASE_URL=
SECRET_KEY=
MISTRAL_API_KEY=
VITE_API_URL=

---

# 🤝 Open Source Contributions

Career Agent is being developed as an open-source project.

**Phase 1 is complete**, and Phase 2 is planned to expand the platform with more advanced AI-powered career features.

Contributors are welcome to help improve the project, fix bugs, add features, improve documentation, optimize performance, and experiment with new AI capabilities.

## 🚀 Phase 2 — Open for Contributions

Some planned Phase 2 areas include:

- 🤖 AI-powered job discovery
- 🎯 Intelligent job-to-resume matching
- 📊 Advanced skill-gap analysis
- 🧠 Personalized career roadmap generation
- 💼 Improved job recommendation engine
- 📄 Advanced resume optimization
- ✉️ AI-powered cover letter improvements
- 🎤 AI interview preparation
- 📈 Application analytics
- 🔄 Improved application workflow automation
- 🧩 Agentic AI career workflows
- ⚡ Performance and scalability improvements
- 🧪 Automated testing
- 🔐 Security improvements
- 📚 Documentation improvements

### 💡 Have an Idea?

If you have an idea for improving Career Agent:

1. Open an Issue
2. Explain the problem or proposed feature
3. Discuss the approach
4. Fork the repository
5. Create a feature branch
6. Implement the change
7. Submit a Pull Request

Example:

```bash
git checkout -b feature/job-matching

Make your changes, then:

git add .
git commit -m "Add intelligent job matching"
git push origin feature/job-matching

Open a Pull Request on GitHub.

🌟 Contributors

Thanks to everyone who contributes to Career Agent!

<!-- Contributors will be added here as the project grows. --> <a href="https://github.com/1616piyu/career-agent/graphs/contributors"> <img src="https://contrib.rocks/image?repo=1616piyu/career-agent" /> </a>

Want to contribute?

👉 Open an issue or submit a pull request.

🗺️ Roadmap
Phase 1 — Foundation ✅
 Authentication
 User profiles
 Resume management
 Resume parsing
 ATS scoring
 Job management
 Job analysis
 Resume optimization
 Cover letter generation
 Application management
 PostgreSQL database
 Production API
 Production frontend
 Vercel deployment
 Render deployment
Phase 2 — Intelligence 🚧
 AI job discovery
 Intelligent job matching
 Advanced skill-gap analysis
 Personalized career roadmap
 Improved recommendations
 Interview preparation
 Application analytics
 Agentic AI workflows
 Advanced automation
Phase 3 — Scale 🔮
 Advanced personalization
 Multi-agent career workflows
 Better observability
 Automated testing pipeline
 Performance optimization
 Community-driven integrations
