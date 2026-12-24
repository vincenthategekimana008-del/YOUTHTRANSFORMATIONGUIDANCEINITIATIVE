# Youth Transformation Guidance Initiatives (YTGI)

A structured personal transformation and development journey for secondary-school students in Rwanda.

**Slogan:** Transform the Mindset. Empower the Person. Change the Behaviour. Build the Future.

## Project Structure

- `backend/` — Node.js + Express + Prisma + Neon PostgreSQL REST API
- `frontend/` — React + Vite + Tailwind CSS public website and admin portal

## Local Development

### Backend

```bash
cd backend
npm install
npx prisma generate
npm run dev
```

## Deployment

### Frontend (Vercel)

Set this in Vercel (Project Settings → Environment Variables) and rebuild:

```
VITE_API_URL=https://youthtg-backend.onrender.com/api/v1
```

Production builds default to `https://youthtg-backend.onrender.com/api/v1` even if the env var is unset. The API URL **must be HTTPS** — browsers block `http://` requests from an HTTPS site as mixed content. Any `localhost` or `http://` value is ignored on deployed HTTPS sites, and production never falls back to `localhost`. Local development uses `http://localhost:5000/api/v1` (via `frontend/.env` and the Vite dev proxy).

Canonical production origin: `https://youthtransformationguidanceinitiati.vercel.app`. Both `frontend/vercel.json` (when Vercel Root Directory is `frontend`) and root `vercel.json` (when Vercel Root Directory is the repository root) rewrite `/api/*` and `/uploads/*` to Render and provide the SPA fallback `(.*) -> /index.html` so direct visits to `/login`, `/team`, and `/admin/co-founders` return 200 instead of 404.

Emergency override without a rebuild: open the site with `?api_url=https://your-backend.example.com/api/v1`, or run `setApiBase('https://...')` from the console. The value is stored in `localStorage.ytgi_api_url`; call `clearApiBase()` to remove it.

### Backend (Render)

Service settings:

- **Root Directory:** `backend`
- **Build Command:** `npm install` (runs `prisma generate` via the `@prisma/client` postinstall hook)
- **Start Command:** `npm start` (`node src/server.js`)
- **Health Check Path:** `/api/v1/health` (or `/` — both return HTTP 200)
- **Do NOT set `PORT`** in Render environment variables: Render assigns the port dynamically and overrides it automatically. A hardcoded `PORT=5000` makes Render's health checks fail with HTTP 503.

Set these environment variables on the Render service (keep existing secret values):

```
FRONTEND_URL=https://youthtransformationguidanceinitiati.vercel.app
CORS_ORIGIN=https://youthtransformationguidanceinitiati.vercel.app
DATABASE_URL=<Neon PostgreSQL connection string>
JWT_ACCESS_SECRET=<existing secret>
JWT_REFRESH_SECRET=<existing secret>
NODE_ENV=production
```

The deployed backend already allows the Vercel production and preview domains in `backend/src/server.js`.

> Render's free tier sleeps after inactivity. The first request after a cold start can take ~50 seconds; the login page waits for the response without a timeout. If `/api/v1/health` still returns 503 after a manual deploy, check Render's Logs tab for a build/startup crash and confirm the service is not suspended or out of free hours.