# Expense Tracker

Full-stack expense management app with JWT auth, transactions, budgets, categories, reports, and bank CSV import.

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

### Main routes

- `POST /api/v1/auth/signup` / `login`
- `GET|POST|DELETE /api/v1/category/...`
- `GET|POST|DELETE /api/v1/transaction/...`
- `POST /api/v1/transaction/import/preview` / `confirm`
- `GET|POST /api/v1/budget/...`
- `GET /api/v1/reports` / `reports/dashboard`

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173` and proxies `/api` to the backend.

## Features

- Login / Register
- Dashboard with month/year filters
- Transactions (manual + bank CSV import)
- Categories & Budgets
- Reports
- Settings
