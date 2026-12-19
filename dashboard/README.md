# OrderKing Time Tracker — Admin Dashboard

Vite + React + TypeScript + Tailwind. Layout uses a central `axios/api-client`, domain `apis/` modules, `pages/`, and `components/layout`.

Routing uses **TanStack Router** (file routes under `src/routes/`).

Forms use **TanStack Form** + **Zod**. Server state uses **TanStack Query**. Tables use **TanStack Table**. UI primitives come from **shadcn**.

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
  axios/api-client.ts           # Bearer + 401 → /login
  apis/                         # domain HTTP helpers (pages call these)
  routes/                       # TanStack file routes
  pages/                        # screen UI
  components/layout/            # sidebar shell
  components/ui/                # shadcn primitives
  providers/query-provider.tsx  # QueryClient, mutation toasts, cache invalidation
  lib/utils.ts                  # cn()
  hooks/ store/ types/ utils/
```

Mutation screens should set `meta.successMessage` / `meta.errorMessage` / `meta.invalidatesQueries`. The QueryProvider toasts those; pages should not toast mutations by hand. Query failures stay on the page.
