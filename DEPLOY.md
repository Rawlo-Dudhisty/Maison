# 🚀 Maison Fashion — Windows Run Guide

## ✅ Prerequisites

Install these first:

| Tool | Link | Notes |
|------|------|-------|
| Node.js 18+ | https://nodejs.org | Choose LTS |
| Python 3.10+ | https://python.org | ✅ Check "Add Python to PATH" |
| PostgreSQL | https://postgresql.org/download/windows | Remember your password |

---

## 🗄️ Database Setup (Do once)

1. Open **pgAdmin** (installed with PostgreSQL)
2. Right-click **Databases** → **Create** → **Database**
3. Name it: `maison_db` → Save
4. Open the **Query Tool** and run the file:
   `database/migrations/001_init.sql`

OR use **psql** in Command Prompt:
```
psql -U postgres -c "CREATE DATABASE maison_db;"
psql -U postgres -d maison_db -f database\migrations\001_init.sql
```

---

## 🚀 Option 1 — First Time Setup (Recommended)

Double-click:
```
setup-and-run.bat
```
This will:
- ✅ Check Node.js, Python, PostgreSQL
- ✅ Install all npm and pip packages
- ✅ Start all 3 services in ONE terminal

---

## ⚡ Option 2 — Daily Run (After first setup)

Double-click:
```
start-windows.bat
```
Just runs everything directly. No installs.

---

## 🖥️ Option 3 — PM2 (Run in Background, Survives Terminal Close)

Best when deploying on a Windows Server or VPS.

```
npm install -g pm2
npm install -g pm2-windows-startup

cd frontend
npm run build
cd ..

pm2 start ecosystem.config.js
pm2 save
pm2-startup install
```

Useful PM2 commands:
```
pm2 list              → see all running apps
pm2 logs              → view all logs
pm2 restart all       → restart everything
pm2 stop all          → stop everything
pm2 monit             → live dashboard
```

---

## 🌐 Running URLs

| Service   | URL |
|-----------|-----|
| Frontend  | http://localhost:3000 |
| Backend   | http://localhost:5000 |
| AI Service| http://localhost:8000 |

---

## ⚙️ Editing Config Files

**Backend** password/port → `backend\.env`
```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/maison_db
PORT=5000
```

**AI Keys** → `ai-service\.env`
```
OPENAI_API_KEY=sk-your-key-here
```

**Frontend** API URL → `frontend\.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---------|-----|
| `npm` not found | Install Node.js from nodejs.org |
| `python` not found | Reinstall Python, check "Add to PATH" |
| PostgreSQL connection error | Update password in `backend\.env` |
| Port already in use | Run: `netstat -ano \| findstr :3000` then `taskkill /PID <pid> /F` |
| AI not working | Add `OPENAI_API_KEY` in `ai-service\.env` |
