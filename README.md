# 🐔 MyPoultryBook — Poultry Farm Management System

A full-stack web app for poultry farmers to manage daily operations — flocks, egg
production, expenses, sales — with an interactive analytics dashboard. Built to the
spec in `poultry.md`.

**Stack:** Java 17 · Spring Boot 3 · Spring Security + JWT · Spring Data JPA · PostgreSQL
(H2 for local dev) · React 18 · Vite · TypeScript · Tailwind CSS · Recharts · Axios.

---

## Features

- **Auth** — register/login, JWT, BCrypt password hashing, protected routes, per-user data isolation.
- **Dashboard** — KPI cards (Total Eggs, Revenue, Expenses, Net Profit, Live Birds) + a
  Production Trend line chart (last 7 days) and an Expense Breakdown pie chart.
- **Flocks** — add/edit batches, log mortality, automatic live-bird-count calculation, % alive bar.
- **Daily Production** — record Grade A / Cracked / Dirty eggs with auto breakage %, history table.
- **Expenses** — full CRUD, 6 categories (Feed, Medicine, Labor, Electricity, Transport, Other), monthly summary.
- **Egg Sales** — record sales with live revenue calculation (quantity × price).
- **Reports** — Profit & Loss, production totals/breakage, expense analysis, 30-day production bar chart.

---

## Project Structure

```
Poultry/
├── backend/    Spring Boot REST API  (com.poultrybook)
│   └── src/main/java/com/poultrybook/
│       ├── domain/       User, FlockBatch, MortalityLog, DailyProduction, Expense, EggSale
│       ├── repository/   Spring Data repositories
│       ├── security/     JWT filter, SecurityConfig, UserDetails
│       ├── service/      business logic + dashboard analytics
│       ├── web/          REST controllers + DTOs + error handling
│       └── config/       demo data seeder
└── frontend/   React + TS + Tailwind + Recharts (Vite)
    └── src/
        ├── pages/        Dashboard, Flocks, ProductionPage, Expenses, Sales, Reports, Login, Register
        ├── components/   Layout (sidebar), Modal, icons, ProtectedRoute
        ├── api.ts        Axios client (JWT interceptor) + ₹ formatter
        └── auth.tsx      Auth context
```

---

## Prerequisites
- **Java 17+** and **Maven 3.9+**
- **Node 18+** and **npm**
- **PostgreSQL** — *optional* (default `dev` profile uses in-memory H2)

---

## Running locally

### 1. Backend  (port **8081**)
```bash
cd backend
mvn spring-boot:run
```
- Defaults to an **in-memory H2** database (`dev` profile) — no setup, data resets on restart.
  H2 console: http://localhost:8081/h2-console (JDBC `jdbc:h2:mem:poultry`, user `sa`, no password).
- **To use PostgreSQL**, run with the `postgres` profile:
  ```bash
  mvn spring-boot:run -Dspring-boot.run.profiles=postgres
  ```
  Env vars (defaults): `DB_HOST=localhost DB_PORT=5432 DB_NAME=poultrybook DB_USER=postgres DB_PASSWORD=postgres`.
  Create the database first; Hibernate creates the tables.

### 2. Frontend  (port **5173**)
```bash
cd frontend
npm install
npm run dev
```
Talks to the API at `http://localhost:8081/api` (override via `VITE_API_URL` in `frontend/.env`).

> On Windows PowerShell, if `npm` is blocked by execution policy, use `npm.cmd run dev`
> or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.

---

## Demo Account
Seeded on first start (with 2 flocks, 14 days of production, expenses across all categories, and sales):

| Email | Password |
|-------|----------|
| `demo@poultrybook.in` | `demo123` |

---

## Key API Endpoints
| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/register` · `/api/auth/login` | Auth (returns JWT) |
| GET | `/api/dashboard/summary` | KPIs + trend + expense breakdown |
| GET/POST/PUT/DELETE | `/api/flocks` (+ `/{id}/mortality`) | Flock & mortality management |
| GET/POST/DELETE | `/api/production` | Daily egg production |
| GET/POST/PUT/DELETE | `/api/expenses` | Expense management |
| GET/POST/DELETE | `/api/sales` | Egg sales |
| GET | `/api/reports/summary` | P&L + production + analysis |

All endpoints except `/api/auth/**` require `Authorization: Bearer <token>`.

---

## Verified
- `mvn clean compile` — backend compiles ✅
- `npm run build` — frontend type-checks & builds ✅
- End-to-end smoke test: register/login → dashboard KPIs & charts → flocks (live count) →
  production (breakage) → expenses → sales (auto revenue) → reports (P&L), with
  per-user data isolation confirmed ✅

---

## Notes / Not in MVP
Per the spec's out-of-scope list: Invoice PDF generation, multi-language, and multi-user
roles are not implemented. Deployment configs (Render/Vercel) are not included but the
app is deploy-ready (env-driven DB + CORS).
