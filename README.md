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

Set this environment variable in the Vercel project (Project Settings → Environment Variables) and rebuild:

```
VITE_API_URL=https://youthtg-backend.onrender.com/api/v1
```

`frontend/.env.production` contains the same value for local production builds. The API URL **must be HTTPS** — browsers block `http://` requests from an HTTPS site as mixed content.

### Backend (Render)

Set these environment variables on the Render service:

```
FRONTEND_URL=https://youthtransformationguidanceiniti.vercel.app
CORS_ORIGIN=https://youthtransformationguidanceiniti.vercel.app
```

The deployed backend already allows the Vercel production and preview domains in `backend/src/server.js`.

> Render's free tier sleeps after inactivity. The first request after a cold start can take ~50 seconds; the login page waits for the response without a timeout.