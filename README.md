# 🛍️ Maison Fashion House — Windows Setup

## Quick Start

1. Install Node.js  → https://nodejs.org  (LTS)
2. Install Python   → https://python.org  (check "Add to PATH")
3. Install Postgres → https://postgresql.org/download/windows

4. Setup database in pgAdmin:
   - Create database named:  maison_db
   - Run file: database\migrations\001_init.sql

5. Double-click:  setup-and-run.bat

Done! Open http://localhost:3000

---

## Files

| File | Purpose |
|------|---------|
| setup-and-run.bat | First time: installs everything + starts |
| start-windows.bat | Daily use: just starts all services |
| ecosystem.config.js | PM2 production config |
| DEPLOY.md | Full detailed guide |

---

## Services

| Service | Port | Tech |
|---------|------|------|
| Frontend | 3000 | Next.js 14 |
| Backend | 5000 | Node.js + Express |
| AI Service | 8000 | FastAPI + LangChain |
| Database | 5432 | PostgreSQL |

---

See DEPLOY.md for full instructions, PM2 setup, and troubleshooting.
