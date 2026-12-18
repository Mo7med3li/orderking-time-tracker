# OrderKing Time Tracker — Admin Dashboard

Vite + React + TypeScript + Tailwind. Structure mirrors br-clubs-admin-portal habits: central `axios/api-client`, domain `apis/`, `pages/`, `components/layout`.

Routing uses **TanStack Router** (file routes under `src/routes/`). The OrderKing brief does not lock a router; TanStack matches the TanStack tooling already used in day-to-day admin work.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

App: `http://localhost:5173`

## Structure

```
src/
  axios/api-client.ts   # Bearer + 401 → /login
  apis/                 # domain HTTP helpers (pages call these)
  routes/               # TanStack file routes
  pages/                # screen UI
  components/layout/    # sidebar shell
  hooks/ providers/ store/ types/ utils/
```
