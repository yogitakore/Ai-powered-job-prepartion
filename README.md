# AI Job Prep Platform

Next-gen AI powered job preparation platform featuring:
- Dark mesh glassmorphic landing (`/`) and authentication (`/login` with Login / Register toggle)
- Personalized preparation roadmaps (Scaler, FAANG, and top startups) with task progress persistence
- Interactive AI Mock Interview Studio (DSA, System Design, Behavioral, Full-Stack) with bar-raiser scorecards
- AI Resume & ATS Analyzer with keyword gaps and impact bullet rewrites

## Prerequisites
- Node.js 18+ installed
- `GROQ_API_KEY` set in `backend/.env`

## Setup and Running

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
The backend runs on `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
npm install
npm start
```
The frontend runs on `http://localhost:3000`.
