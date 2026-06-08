# MyPoultryBook — Poultry Farm Management System (Project Context)

> Paste this whole file into Claude to get help (e.g., pushing to GitHub, writing a
> README, deploying, adding features). It fully describes the project.

## 1. Summary
MyPoultryBook is a full-stack web application that helps poultry farm owners manage daily
operations — flock batches, egg production, expenses, and sales — and analyze profits through
an interactive analytics dashboard. Money values are in INR (₹). Data is isolated per user.

## 2. Tech Stack
- **Backend:** Java 17, Spring Boot 3.2, Spring Security, JWT (jjwt), Spring Data JPA, Hibernate.
- **Database:** PostgreSQL (production profile) / H2 in-memory (default `dev` profile, zero setup).
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios, Recharts (charts).
- **Build:** Maven (backend), npm/Vite (frontend).
- **Auth:** Stateless JWT, BCrypt password hashing, protected routes, per-user data isolation.

## 3. Repository Layout
```
Poultry/
├── README.md
├── PROJECT_OVERVIEW.md          (this file)
├── .gitignore
├── poultry.md                   (original spec)
├── backend/                     Spring Boot REST API
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/poultrybook/
│       │   ├── PoultryBookApplication.java
│       │   ├── domain/          User, FlockBatch, MortalityLog, DailyProduction, Expense, EggSale
│       │   ├── repository/      Spring Data JPA repositories (with aggregation queries)
│       │   ├── security/        JwtService, JwtAuthFilter, SecurityConfig, AppUserDetails(Service)
│       │   ├── service/         AuthService, FlockService, ProductionService, ExpenseService,
│       │   │                    SaleService, DashboardService, CurrentUserService
│       │   ├── web/             REST controllers + dto/ (request/response records) + error handling
│       │   └── config/          DataSeeder (demo data)
│       └── resources/application.yml   (dev=H2, postgres profile)
└── frontend/                    React + TypeScript + Tailwind + Recharts (Vite)
    ├── package.json, vite.config.ts, tailwind.config.js, tsconfig.json
    ├── .env                     (VITE_API_URL=http://localhost:8081/api)
    └── src/
        ├── main.tsx, App.tsx, types.ts, api.ts, auth.tsx, index.css
        ├── components/          Layout (sidebar), Modal, icons, ProtectedRoute
        └── pages/               Dashboard, Flocks, ProductionPage, Expenses, Sales, Reports,
                                 Login, Register
```

## 4. Features (6 modules)
- **Auth:** register (name, email, phone, password, farm name) / login; JWT; BCrypt.
- **Dashboard:** KPI cards (Total Eggs, Revenue, Expenses, Net Profit, Live Birds) + a
  Production Trend line chart (last 7 days) + an Expense Breakdown pie chart (Recharts).
- **Flocks:** create/edit/delete batches; log mortality; automatic live-bird-count calculation
  (initialCount − total mortality); % alive progress bar; ACTIVE/CLOSED status.
- **Daily Production:** record Grade A / Cracked / Dirty eggs; auto total + breakage % per entry;
  history table with summary stats.
- **Expenses:** full CRUD; 6 categories (Feed, Medicine, Labor, Electricity, Transport, Other);
  total + this-month summaries.
- **Egg Sales:** record sales (customer, quantity, price/egg); revenue auto-calculated
  (quantity × price); live revenue preview in the form.
- **Reports:** Profit & Loss (Revenue − Expenses = Net Profit), production totals + breakage %,
  expense analysis pie, 30-day production bar chart.

## 5. Core Business Rules / Formulas
- Live bird count = flock.initialCount − SUM(mortality.count); mortality cannot exceed bird count.
- Egg total = gradeA + cracked + dirty; breakage % = (cracked + dirty) / total × 100.
- Sale revenue = quantity × pricePerEgg (computed and stored at save time).
- Net Profit = total sales revenue − total expenses (also used for dashboard + reports).
- Every record is scoped to the authenticated user; cross-user access is forbidden.

## 6. Key REST Endpoints (base: http://localhost:8081/api)
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /dashboard/summary` (KPIs + trend + expense breakdown),
  `GET /dashboard/production-trend?days=N`, `GET /dashboard/expense-breakdown`
- `GET/POST /flocks`, `GET/PUT/DELETE /flocks/{id}`, `POST /flocks/{id}/close`,
  `GET/POST /flocks/{id}/mortality`
- `GET/POST /production`, `DELETE /production/{id}`
- `GET/POST /expenses`, `PUT/DELETE /expenses/{id}`
- `GET/POST /sales`, `DELETE /sales/{id}`
- `GET /reports/summary` (P&L + production + analysis)
- Auth header: `Authorization: Bearer <token>` on everything except `/auth/**`.

## 7. Database Tables
- **users** (id, name, email[unique], phone, password[bcrypt], farmName, createdAt)
- **flock_batches** (id, user→users, name, breed, initialCount, startDate, status, notes)
- **mortality_log** (id, flock→flock_batches, date, count, cause)
- **daily_production** (id, flock→flock_batches, date, gradeAEggs, crackedEggs, dirtyEggs)
- **expenses** (id, user→users, date, category, amount, note)
- **egg_sales** (id, user→users, date, customerName, quantity, pricePerEgg, revenue)

## 8. How to Run Locally
**Backend (port 8081):**
```bash
cd backend
mvn spring-boot:run            # H2 in-memory by default; data resets on restart
# PostgreSQL instead:  mvn spring-boot:run -Dspring-boot.run.profiles=postgres
# (env: DB_HOST, DB_PORT=5432, DB_NAME=poultrybook, DB_USER=postgres, DB_PASSWORD=postgres)
```
**Frontend (port 5174):**
```bash
cd frontend
npm install
npm run dev                    # Windows PowerShell: use `npm.cmd run dev`
```
Open http://localhost:5174.

> Note: the Poultry frontend uses port **5174** and backend **8081**, so it can run at the same
> time as the Car project (frontend 5173 / backend 8080) without conflicts.

## 9. Demo Account (seeded)
| Email                  | Password |
|------------------------|----------|
| demo@poultrybook.in    | demo123  |

Seed includes 2 flocks, ~14 days of production for each, expenses across all categories, and
several egg sales — so the dashboard and reports show real charts immediately.

## 10. Not Implemented (intentionally out of scope)
Per the spec: Invoice PDF generation, multi-language support, multi-user roles. The app is
deploy-ready (env-driven DB + CORS) but Render/Vercel deployment configs are not included.

## 11. What I Want Help With
Push this project to GitHub: check `.gitignore`, initialize the repo, make a first commit,
create a GitHub repository, and push. Also help write a strong README and (optionally) add
deployment instructions for Render (backend) + Vercel (frontend) + a hosted PostgreSQL.
```bash
# Reference commands (run from the Poultry/ folder):
git init
git add .
git commit -m "Initial commit: MyPoultryBook poultry farm management system"
git branch -M main
# create an empty repo named mypoultrybook on GitHub, then:
git remote add origin https://github.com/<your-username>/mypoultrybook.git
git push -u origin main
```
Notes: `.gitignore` already excludes `backend/target/`, `frontend/node_modules/`, and
`frontend/dist/`.
```
