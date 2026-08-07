# Expense Tracker

A full-stack personal finance app to track income and expenses, set budgets, analyze spending, and import monthly bank statements from CSV.

**Repo:** [Jatin-GI/Expense_Tracker](https://github.com/Jatin-GI/Expense_Tracker)

---

## Features

- **Authentication** — JWT signup/login with protected routes
- **Dashboard** — income, expenses, balance, budget progress, recent transactions
- **Transactions** — add, list, filter by type; supports cash/card/bank/UPI
- **Bank CSV import** — upload HDFC / ICICI / SBI / Axis / generic statements, preview, auto-categorize, then confirm
- **Categories** — custom income and expense categories
- **Budgets** — monthly limits per category with progress tracking
- **Reports** — savings rate, spending by category, payment methods, monthly trends
- **Month / year filters** — view dashboard and reports for any period
- **Settings** — update profile name and email

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express |
| Database | PostgreSQL (Sequelize ORM) |
| Auth | JWT + bcrypt |
| Deploy | Neon (DB), Render (API), Vercel (UI) |

---

## Project Structure

```
expense_tracker/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection
│   │   ├── controller/      # Auth, transactions, budgets, reports, CSV import
│   │   ├── middleware/      # JWT auth
│   │   ├── models/          # User, Category, Transaction, Budget, BankStatementImport
│   │   ├── routes/          # REST API routes
│   │   ├── utils/           # Token, CSV parser, date helpers
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Layout, CSV import, UI widgets
│   │   ├── context/         # Auth context
│   │   ├── pages/           # Login, Dashboard, Transactions, etc.
│   │   ├── services/        # API client
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── DEPLOY.md                # Free-tier cloud deploy guide
└── README.md
```

---

## Data Model

```
User 1 ──< Category
User 1 ──< Transaction
User 1 ──< Budget
User 1 ──< BankStatementImport

Category 1 ──< Transaction
Category 1 ──< Budget
```

---

## Local Setup

### Prerequisites

- Node.js 18+
- PostgreSQL (local) **or** a Neon connection string

### 1. Clone

```bash
git clone https://github.com/Jatin-GI/Expense_Tracker.git
cd Expense_Tracker
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Fill `.env` (see `backend/.env.example`):

```env
PORT=8080
NODE_ENV=development
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_long_random_secret

# Neon / managed Postgres
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
DB_SSL=true

# Or local Postgres (when DATABASE_URL is empty)
DB_NAME=expense_tracker
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432
```

API: `http://localhost:8080`  
Health: `http://localhost:8080/api/health`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173`  
Vite proxies `/api` to the backend in development.

For production builds, set:

```env
VITE_API_URL=https://YOUR-API-HOST/api/v1
```

---

## API Overview

Base path: `/api/v1`

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/signup` | No | Register |
| POST | `/auth/login` | No | Login |
| GET | `/auth/me` | Yes | Current user |
| PUT | `/auth/profile` | Yes | Update profile |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/category/` | List categories |
| POST | `/category/add` | Create category |
| DELETE | `/category/delete/:id` | Delete category |

### Transactions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/transaction/get-all` | List (optional `type`, `month`, `year`) |
| POST | `/transaction/add` | Create transaction |
| DELETE | `/transaction/delete/:id` | Delete transaction |
| POST | `/transaction/import/preview` | Parse bank CSV |
| POST | `/transaction/import/confirm` | Save imported rows |
| GET | `/transaction/import/history` | Import history |

### Budgets

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/budget/get-all` | List budgets (`month`, `year`) |
| POST | `/budget/add` | Create budget |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reports/dashboard` | Dashboard stats |
| GET | `/reports` | Full reports |

Protected routes require:

```http
Authorization: <JWT_TOKEN>
```

---

## Screens

| Route | Screen |
|-------|--------|
| `/login`, `/register` | Auth |
| `/dashboard` | Overview + filters |
| `/transactions` | Manual add + CSV import |
| `/categories` | Manage categories |
| `/budgets` | Monthly limits |
| `/reports` | Analytics |
| `/settings` | Profile |

---

## Bank CSV Import

1. Go to **Transactions → Import CSV**
2. Select bank, month, year, and upload the statement file
3. Preview auto-detected type and category
4. Confirm to save (duplicates by date + amount + description are skipped)

Supported formats: HDFC, ICICI, SBI, Axis, and generic CSV with date / amount / debit-credit columns.

---

## Deployment (Free Tier)

| Service | Platform |
|---------|----------|
| Database | [Neon](https://neon.tech) |
| Backend | [Render](https://render.com) |
| Frontend | [Vercel](https://vercel.com) |

Step-by-step instructions: **[DEPLOY.md](./DEPLOY.md)**

---

## Scripts

**Backend**

```bash
npm run dev    # nodemon
npm start      # production
```

**Frontend**

```bash
npm run dev      # Vite dev server
npm run build    # production build
npm run preview  # preview build
```

---

## License

ISC
