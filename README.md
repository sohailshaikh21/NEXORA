# NEXORA — Intelligent Mental Wellness Companion

Local-first desktop wellness app (Electron + React + FastAPI + encrypted SQLite).

## Features
- Smart nudges (eye rest, hydration, movement, mindful check-in)
- Google Calendar sync (meetings pause nudges)
- Real LLM chat (Gemini / OpenAI) with safety fallback
- Analytics, Profile, Gamification (points, streaks, badges)
- Encrypted local DB (APSW SQLite3MC, AES-256)
- Privacy-first: no keystrokes/screenshots, data stays on device

## Dev setup
Backend:
    cd backend
    python -m venv .venv
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    python run.py

Frontend (new terminal):
    npm install
    npm run dev

## API keys
Settings -> Chatbot -> AI Provider me Gemini/OpenAI key daalein (OS keychain me save hoti hai).

## Build
GitHub -> Actions -> Build Windows Installer -> Run workflow.
Artifacts: NEXORA-Installer (.exe) aur NEXORA-Portable (SAC-safe portable).
