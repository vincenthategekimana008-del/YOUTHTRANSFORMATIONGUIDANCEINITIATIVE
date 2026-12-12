# Youth Transformation and Guidance Program (YTGP)

A structured personal transformation and development journey for secondary-school
students in Rwanda.

**Slogan:** Transform the Mindset. Empower the Person. Change the Behaviour. Build the Future.

## Structure

- `backend/` — Node.js + Express + Prisma + Neon PostgreSQL REST API
- `frontend/` — React + Vite + Tailwind CSS public website and admin portal

## Local development

### Backend
```bash
cd backend
npm install
# create .env from .env.example and fill in DATABASE_URL, DIRECT_URL, JWT secrets
npx prisma generate
npm run dev