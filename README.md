# Expense Tracker

Full-stack expense management app with JWT auth, transactions, budgets, categories, reports, and bank CSV import.

**Live deploy (free tier):** see [DEPLOY.md](./DEPLOY.md)  
Neon (Postgres) + Render (API) + Vercel (frontend)

## Structure

```
expense_tracker/
├── backend/   # Express + Sequelize + PostgreSQL API
└── frontend/  # React + Vite + Tailwind UI
```

## Backend setup

```bash
cd backend
cp .env.example .env   # fill in DB + JWT values
npm install
npm run dev
```

API runs at `http://localhost:8080` (or your `PORT`).

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173` and proxies `/api` to the backend locally.
In production set `VITE_API_URL` to your Render API URL.
