# OrderKing Time Tracker

MVP time clock system for the OrderKing full-stack challenge: **mobile** (Expo) · **backend** (Fastify) · **dashboard** (Vite + TanStack Router).

```
mobile  ──JWT──►  backend  ──►  Supabase (Auth + Postgres)
dashboard ─JWT─►     ▲
```

## Packages

| Folder | Stack | Role |
|--------|--------|------|
| [`mobile/`](./mobile) | Expo + React Native | Employee clock / breaks / shifts |
| [`backend/`](./backend) | Fastify + Zod + Supabase | Business rules + REST API |
| [`dashboard/`](./dashboard) | Vite + React + Tailwind + TanStack Router | Admin approve / reports |

Folder conventions follow day-to-day projects (feature modules on the API, `apis/` + axios client on the admin UI) rather than a generic tutorial layout. Clean code / SOLID expectations apply across all three packages.

## Quick start

### Database (once)

1. Create a Supabase project.
2. Run [`backend/supabase/schema.sql`](./backend/supabase/schema.sql) in the SQL Editor.
3. Copy API keys into `backend/.env` (see [`backend/.env.example`](./backend/.env.example)).

### Apps

```bash
# API
cd backend && cp .env.example .env && npm install && npm run seed && npm run dev

# Admin (new terminal)
cd dashboard && cp .env.example .env && npm install && npm run dev

# Mobile (new terminal)
cd mobile && cp .env.example .env && npm install && npm start
```

## Test credentials

After `cd backend && npm run seed`:

| Role | Email | Password |
|------|--------|----------|
| Admin | `admin@orderking.local` | `Password123!` |
| Employee | `employee1@orderking.local` | `Password123!` |

More employees: `employee2@orderking.local` … `employee5@orderking.local` (same password). Details: [`backend/README.md`](./backend/README.md).

## Videos

- Walkthrough (4–5 min) — [Walkthrough_time_tracker.mp4](https://drive.google.com/file/d/1af5_LTXgrdtUJEf6l32xadSg_UnZf_Bt/view?usp=sharing)
- Strength showcase (Dashboard, 2–3 min) — [Strength showcase.mp4](https://drive.google.com/file/d/1OXIT56k8V5qo1RREOC3FgxKNKhdcxOIE/view?usp=sharing)
