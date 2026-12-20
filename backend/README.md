# OrderKing Time Tracker — Backend

Fastify + TypeScript REST API. Folder layout mirrors a feature-module Express backend (`modules/`, `middlewares/`, `services/`, Zod `schema/`) adapted for Fastify + Supabase.

## Setup

### 1. Supabase project

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** → New query.
3. Paste the full contents of [`supabase/schema.sql`](./supabase/schema.sql) → **Run**.
4. Open **Project Settings → API** and copy:
   - Project URL → `SUPABASE_URL`
   - `anon` `public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server only — never put this in mobile/dashboard)

### 2. Environment

```bash
cp .env.example .env
# fill SUPABASE_* values
```

### 3. Install, seed, run

```bash
npm install
npm run seed
npm run dev
```

API listens on `http://localhost:3000` by default.

## Test credentials (after `npm run seed`)

| Role | Email | Password |
|------|--------|----------|
| Admin | `admin@orderking.local` | `Password123!` |
| Employee | `employee1@orderking.local` | `Password123!` |
| Employees 2–5 | `employee2@orderking.local` … `employee5@orderking.local` | `Password123!` |

Seed creates ~2 weeks of weekday shifts/entries for each employee, including **late** clock-ins and **overtime**, plus mixed `pending` / `approved` / `corrected` statuses.

Re-running `npm run seed` keeps Auth users/profiles and rebuilds employee shifts/entries.

## Scripts

| Script | What it does |
|--------|----------------|
| `npm run dev` | Start with hot reload (`tsx watch`) |
| `npm run build` | Compile to `dist/` |
| `npm start` | Run compiled server |
| `npm run seed` | Create demo Auth users + sample shifts/entries |

## Structure

```
src/
  index.ts              # entry → bootstrap
  app.ts                # Fastify app + route registration
  middlewares/          # auth, error handler
  common/               # enums + shared Zod fields
  modules/              # auth, shifts, time-entries, reports
  lib/supabase.ts       # Supabase clients (anon + service role)
  utils/response/       # PDF error shape helpers
scripts/
  seed.ts               # seed entry (fail closed on errors)
  seed-helpers.ts       # single-purpose seed helpers
supabase/
  schema.sql            # tables, indexes, RLS, default break rule
```

## Auth API (smoke test)

With `npm run dev` running:

```powershell
# Login (seeded employee)
Invoke-RestMethod -Uri http://localhost:3000/auth/login -Method POST -ContentType "application/json" -Body '{"email":"employee1@orderking.local","password":"Password123!"}'

# /me — paste accessToken from the login response
$token = "PASTE_ACCESS_TOKEN"
Invoke-RestMethod -Uri http://localhost:3000/auth/me -Headers @{ Authorization = "Bearer $token" }

# Fail closed: no token → 401
try { Invoke-RestMethod -Uri http://localhost:3000/auth/me } catch { $_.ErrorDetails.Message }

# Fail closed: wrong password → 401
try {
  Invoke-RestMethod -Uri http://localhost:3000/auth/login -Method POST -ContentType "application/json" -Body '{"email":"employee1@orderking.local","password":"wrong"}'
} catch { $_.ErrorDetails.Message }
```

Expected login body shape:

```json
{
  "accessToken": "...",
  "user": {
    "id": "...",
    "email": "employee1@orderking.local",
    "name": "Amira Hassan",
    "role": "employee",
    "weeklyTargetHours": 40
  }
}
```

`POST /auth/forgot-password` returns a generic success message when Supabase accepts the send (so unknown emails are not leaked). If Supabase rate-limits or cannot send, the API returns 429/502 instead of pretending the email went out. Actual delivery still needs Supabase Auth email settings and a real inbox.

## Time clock API (smoke test)

With a valid employee token (`$token` from login above):

```powershell
# Clock in (empty JSON body is fine)
$entry = Invoke-RestMethod -Uri http://localhost:3000/time-entries/clock-in -Method POST -ContentType "application/json" -Body "{}" -Headers @{ Authorization = "Bearer $token" }

# Start break on that entry
$break = Invoke-RestMethod -Uri "http://localhost:3000/time-entries/$($entry.id)/breaks" -Method POST -ContentType "application/json" -Body "{}" -Headers @{ Authorization = "Bearer $token" }

# End break
Invoke-RestMethod -Uri "http://localhost:3000/breaks/$($break.id)/end" -Method PATCH -ContentType "application/json" -Body "{}" -Headers @{ Authorization = "Bearer $token" }

# Clock out (may include breakRuleWarning)
Invoke-RestMethod -Uri http://localhost:3000/time-entries/clock-out -Method POST -ContentType "application/json" -Body "{}" -Headers @{ Authorization = "Bearer $token" }

# My entries (each item includes break_minutes + worked_minutes)
Invoke-RestMethod -Uri "http://localhost:3000/time-entries/my?page=1&limit=10" -Headers @{ Authorization = "Bearer $token" }

# Active break rule (for mobile Clock hint)
Invoke-RestMethod -Uri http://localhost:3000/breaks/rules -Headers @{ Authorization = "Bearer $token" }
```

## Shifts API (smoke test)

```powershell
# Employee — own shifts (default: last 7 UTC days → future)
$emp = Invoke-RestMethod -Uri http://localhost:3000/auth/login -Method POST -ContentType "application/json" -Body '{"email":"employee1@orderking.local","password":"Password123!"}'
$empToken = $emp.accessToken
Invoke-RestMethod -Uri http://localhost:3000/shifts/my -Headers @{ Authorization = "Bearer $empToken" }

# Admin — create, list, patch
$admin = Invoke-RestMethod -Uri http://localhost:3000/auth/login -Method POST -ContentType "application/json" -Body '{"email":"admin@orderking.local","password":"Password123!"}'
$adminToken = $admin.accessToken
$empId = $emp.user.id
$start = (Get-Date).ToUniversalTime().AddDays(1).Date.AddHours(9).ToString("yyyy-MM-ddTHH:mm:ss.000Z")
$end = (Get-Date).ToUniversalTime().AddDays(1).Date.AddHours(17).ToString("yyyy-MM-ddTHH:mm:ss.000Z")
$created = Invoke-RestMethod -Uri http://localhost:3000/shifts -Method POST -ContentType "application/json" -Headers @{ Authorization = "Bearer $adminToken" } -Body (@{ userId = $empId; plannedStart = $start; plannedEnd = $end; location = "Main branch" } | ConvertTo-Json)
# Admin list items include employeeName (missing profile → "Unknown")
Invoke-RestMethod -Uri "http://localhost:3000/shifts?userId=$empId&limit=5" -Headers @{ Authorization = "Bearer $adminToken" }
Invoke-RestMethod -Uri "http://localhost:3000/shifts/$($created.id)" -Method PATCH -ContentType "application/json" -Headers @{ Authorization = "Bearer $adminToken" } -Body '{"status":"cancelled"}'

# Fail closed: employee calling admin list → 403
try { Invoke-RestMethod -Uri http://localhost:3000/shifts -Headers @{ Authorization = "Bearer $empToken" } } catch { $_.ErrorDetails.Message }

# Fail closed: no token → 401
try { Invoke-RestMethod -Uri http://localhost:3000/shifts/my } catch { $_.ErrorDetails.Message }
```

## Admin time-entry review (smoke test)

```powershell
$admin = Invoke-RestMethod -Uri http://localhost:3000/auth/login -Method POST -ContentType "application/json" -Body '{"email":"admin@orderking.local","password":"Password123!"}'
$adminToken = $admin.accessToken
$emp = Invoke-RestMethod -Uri http://localhost:3000/auth/login -Method POST -ContentType "application/json" -Body '{"email":"employee1@orderking.local","password":"Password123!"}'
$empToken = $emp.accessToken

Invoke-RestMethod -Uri http://localhost:3000/auth/employees -Headers @{ Authorization = "Bearer $adminToken" }
$list = Invoke-RestMethod -Uri "http://localhost:3000/time-entries?status=pending&limit=5" -Headers @{ Authorization = "Bearer $adminToken" }
$pending = $list.items | Where-Object { $_.clock_out } | Select-Object -First 1
Invoke-RestMethod -Uri "http://localhost:3000/time-entries/$($pending.id)/approve" -Method PATCH -ContentType "application/json" -Body "{}" -Headers @{ Authorization = "Bearer $adminToken" }

$toCorrect = ($list.items | Where-Object { $_.id -ne $pending.id -and $_.clock_out } | Select-Object -First 1)
Invoke-RestMethod -Uri "http://localhost:3000/time-entries/$($toCorrect.id)/correct" -Method PATCH -ContentType "application/json" -Headers @{ Authorization = "Bearer $adminToken" } -Body '{"correctionNote":"Adjusted clock-out after forgotten punch."}'

# Fail closed: employee on admin list → 403
try { Invoke-RestMethod -Uri http://localhost:3000/time-entries -Headers @{ Authorization = "Bearer $empToken" } } catch { $_.ErrorDetails.Message }
try { Invoke-RestMethod -Uri http://localhost:3000/auth/employees -Headers @{ Authorization = "Bearer $empToken" } } catch { $_.ErrorDetails.Message }

# Fail closed: no token → 401
try { Invoke-RestMethod -Uri http://localhost:3000/time-entries } catch { $_.ErrorDetails.Message }

# Fail closed: correct without note → 400
try {
  Invoke-RestMethod -Uri "http://localhost:3000/time-entries/$($pending.id)/correct" -Method PATCH -ContentType "application/json" -Headers @{ Authorization = "Bearer $adminToken" } -Body '{}'
} catch { $_.ErrorDetails.Message }
```

## Reports API (smoke test)

```powershell
$admin = Invoke-RestMethod -Uri http://localhost:3000/auth/login -Method POST -ContentType "application/json" -Body '{"email":"admin@orderking.local","password":"Password123!"}'
$adminToken = $admin.accessToken
$emp = Invoke-RestMethod -Uri http://localhost:3000/auth/login -Method POST -ContentType "application/json" -Body '{"email":"employee1@orderking.local","password":"Password123!"}'
$empToken = $emp.accessToken

# KPI summary (default: this UTC week Monday → now)
Invoke-RestMethod -Uri http://localhost:3000/reports/summary -Headers @{ Authorization = "Bearer $adminToken" }

# CSV download
Invoke-WebRequest -Uri http://localhost:3000/reports/export -Headers @{ Authorization = "Bearer $adminToken" } -OutFile .\time-entries.csv

# Fail closed: employee → 403
try { Invoke-RestMethod -Uri http://localhost:3000/reports/summary -Headers @{ Authorization = "Bearer $empToken" } } catch { $_.ErrorDetails.Message }

# Fail closed: no token → 401
try { Invoke-RestMethod -Uri http://localhost:3000/reports/summary } catch { $_.ErrorDetails.Message }
```

## Failure notes

- Missing `.env` keys → seed exits with code 1 (fail closed).
- Schema not applied → seed fails on missing tables; run `schema.sql` first.
- RLS is enabled; the API/seed use the **service role**, which bypasses RLS. Clients must not use the service role key.
- Invalid/missing JWT on protected routes → `{ statusCode: 401, error, message }`.
- Duplicate register email → `{ statusCode: 409, error: "Conflict", message }`.
- Double clock-in / running break conflicts → `409`.
- Clock-out with no open entry → `400`.
- Employee hitting admin shift routes → `403`.
- Unknown shift id on PATCH → `404`.
- Approve/correct an open time entry → `400`.
- Approve an already approved entry → `409`.
- Correct without `correctionNote` → `400`.
- Employee hitting admin time-entry routes → `403`.
- Employee hitting `GET /auth/employees` → `403`.
- Employee hitting `/reports/summary` or `/reports/export` → `403`.
- Report `to` before `from` → `400`.
