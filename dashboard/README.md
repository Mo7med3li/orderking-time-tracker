# OrderKing Time Tracker — Admin Dashboard

Vite + React + TypeScript + Tailwind. Layout uses a central `axios/api-client`, domain `apis/` modules, `pages/`, and `components/layout`.

Routing uses **TanStack Router** (file routes under `src/routes/`).

Forms use **TanStack Form** + **Zod**. Server state uses **TanStack Query**. Tables use **TanStack Table**. UI primitives come from **shadcn**. Screens import shared controls from `@/components/...`, for example `@/components/button`.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

App: `http://localhost:5173`

Component gallery (not in the sidebar): `http://localhost:5173/design-system`

## Structure

```
src/
  axios/api-client.ts           # Bearer + 401 → /login
  apis/                         # domain HTTP helpers (pages call these)
  routes/                       # TanStack file routes
  pages/                        # screen UI: loading / error / success
  hooks/                        # TanStack Query hooks, e.g. use-reports-overview
  components/layout/            # sidebar shell
  components/dashboard/         # overview folders: tiles, charts, skeletons
  components/login/             # login folders: schema, forms
  components/time-entries/      # feature folders: schema, forms, filters, tables, modals, skeletons
  components/shifts/            # feature folders: schema, forms, filters, tables, modals, skeletons
  components/reports/           # feature folders: filters, tiles, tables, skeletons
  components/                   # shared dashboard controls: button, field, modal, dialog, table, charts, toaster
  providers/query-provider.tsx  # QueryClient, mutation toasts, cache invalidation
  providers/theme-provider.tsx  # light / dark class on <html>, persisted choice
  lib/theme.ts                  # read / apply / store theme
  lib/utils.ts                  # cn()
  store/ types/ utils/
```

Mutation screens should set `meta.successMessage` / `meta.errorMessage` / `meta.invalidatesQueries`. The QueryProvider toasts those; pages should not toast mutations by hand. Query failures stay on the page (`EmptyState` error + retry).

Charts read colors only from `chart-theme`. Bars start at zero. Every chart can switch to a table of the same numbers.

Theme is Light or Dark. The choice is stored in `localStorage` as `orderking_admin_theme`. Missing or blocked storage falls back to Light. The shell and login page share one toggle.
