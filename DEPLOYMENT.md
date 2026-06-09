# Deploying MyPoultryBook (Render + Vercel + PostgreSQL)

This deploys the **backend + PostgreSQL on Render** and the **frontend on Vercel** — all free tier.
You only need a GitHub account (done), a Render account, and a Vercel account.

The repo already contains everything needed:
- `backend/Dockerfile` — builds and runs the Spring Boot JAR.
- `render.yaml` — Render Blueprint (API web service + managed PostgreSQL).
- `frontend/vercel.json` — SPA routing so React Router URLs work on refresh.
- App reads DB, JWT secret, CORS origin, and PORT from **environment variables**.

---

## Step 0 — Generate a JWT secret (you'll paste it into Render)
Run ONE of these and copy the output (a long Base64 string):
```bash
# Git Bash / macOS / Linux:
openssl rand -base64 48
```
```powershell
# Windows PowerShell (no openssl needed):
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Max 256 }))
```

---

## Step 1 — Backend + database on Render
1. Go to **https://render.com** and sign up / log in (use "Sign in with GitHub").
2. Click **New +  ->  Blueprint**.
3. Select your **`mypoultrybook`** repository. Render reads `render.yaml` and shows a
   web service (`poultrybook-api`) + a PostgreSQL database (`poultrybook-db`).
4. It will prompt for the env vars marked `sync: false`:
   - **APP_JWT_SECRET** = the Base64 string from Step 0.
   - **APP_CORS_ORIGINS** = leave a placeholder for now (e.g. `https://example.vercel.app`);
     you'll update it after Step 2 with your real Vercel URL.
5. Click **Apply**. First build takes ~3–5 minutes (it builds the Docker image).
6. When it's live, copy the API URL, e.g. **`https://poultrybook-api.onrender.com`**.
7. Quick test: open `https://poultrybook-api.onrender.com/api/auth/login` — you should get a
   JSON error (not a connection error). That means the API is up.

> Free tier note: the service **sleeps after 15 min idle**, so the first request after a nap
> takes ~30–50s to wake. The free PostgreSQL is deleted after ~90 days.

---

## Step 2 — Frontend on Vercel
1. Go to **https://vercel.com** and sign up / log in with GitHub.
2. **Add New…  ->  Project**, import the **`mypoultrybook`** repo.
3. Set **Root Directory** to **`frontend`** (click Edit and choose the folder).
   Framework preset auto-detects **Vite**. Build command `npm run build`, output `dist`.
4. Under **Environment Variables**, add:
   - **VITE_API_URL** = `https://poultrybook-api.onrender.com/api`  *(your Render URL + `/api`)*
5. Click **Deploy**. After ~1 min you get a URL like **`https://mypoultrybook.vercel.app`**.

---

## Step 3 — Connect them (CORS)
1. Back in **Render -> poultrybook-api -> Environment**, set
   **APP_CORS_ORIGINS** = your Vercel URL, e.g. `https://mypoultrybook.vercel.app`
   (no trailing slash). Save — Render redeploys automatically.
2. Open your Vercel URL and log in with the seeded demo account:
   **demo@poultrybook.in / demo123**.

Done — your app is live. 🎉

---

## Updating after code changes
Both platforms auto-deploy on every push to `main`:
```bash
git add -A
git commit -m "your change"
git push
```
Render rebuilds the API and Vercel rebuilds the frontend automatically.

## Troubleshooting
- **Login works but data calls fail / "Network error"** → `APP_CORS_ORIGINS` doesn't exactly
  match your Vercel URL (scheme + host, no trailing slash). Fix it on Render.
- **API 500 on startup** → check Render logs; usually the DB env vars or `SPRING_PROFILES_ACTIVE`.
- **First request very slow** → free instance was asleep; it wakes in ~30–50s.
- **Blank page on refreshing a sub-route** → ensure `frontend/vercel.json` is deployed (it is).
