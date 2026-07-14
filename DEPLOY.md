# Expense Tracker — Deploy Guide (Free Tier)

**Stack**

| Layer | Platform | Why |
|-------|----------|-----|
| Database | [Neon](https://neon.tech) | Free Postgres, scale-to-zero |
| Backend | [Render](https://render.com) | Free Node web service |
| Frontend | [Vercel](https://vercel.com) | Free React/Vite hosting |

Repo: https://github.com/Jatin-GI/Expense_Tracker

---

## 1) Neon Postgres

1. Sign up at https://console.neon.tech
2. Create a project
3. Open **Dashboard → Connection string**
4. Copy the URI that looks like:

```text
postgresql://USER:PASSWORD@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require
```

Keep this as `DATABASE_URL`.

---

## 2) Backend on Render

1. Sign up at https://dashboard.render.com with GitHub
2. **New → Web Service**
3. Connect repo `Jatin-GI/Expense_Tracker`
4. Settings:

| Field | Value |
|-------|-------|
| Root Directory | `backend` |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

5. Environment variables:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Neon connection string |
| `DB_SSL` | `true` |
| `JWT_SECRET` | long random string |
| `CLIENT_URL` | your Vercel URL (add after step 3), e.g. `https://expense-tracker.vercel.app` |

6. Deploy → copy the service URL, e.g. `https://expense-tracker-api.onrender.com`
7. Test: `https://YOUR-SERVICE.onrender.com/api/health` → `{ "status": "ok" }`

> Free Render services sleep after ~15 minutes idle. First request may take 30–60s.

---

## 3) Frontend on Vercel

1. Sign up at https://vercel.com with GitHub
2. **Add New Project** → import `Jatin-GI/Expense_Tracker`
3. Settings:

| Field | Value |
|-------|-------|
| Root Directory | `frontend` |
| Framework | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

4. Environment variable:

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://YOUR-RENDER-SERVICE.onrender.com/api/v1` |

5. Deploy → copy Vercel URL
6. Go back to **Render** and set `CLIENT_URL` to that Vercel URL, then redeploy backend

---

## Order checklist

1. Neon → get `DATABASE_URL`
2. Render → deploy backend with Neon + JWT
3. Vercel → deploy frontend with `VITE_API_URL`
4. Update Render `CLIENT_URL` to Vercel URL
5. Open Vercel site → Register → use the app

---

## Local development

```bash
# backend
cd backend
cp .env.example .env
npm install
npm run dev

# frontend
cd frontend
npm install
npm run dev
```
