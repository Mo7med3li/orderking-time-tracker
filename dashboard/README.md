# OrderKing Time Tracker — Admin Dashboard

Vite + React + TypeScript + Tailwind. Layout uses a central `axios/api-client`, domain `apis/` modules, `pages/`, and `components/layout`.

Routing uses **TanStack Router** (file routes under `src/routes/`).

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
