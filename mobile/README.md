# OrderKing Time Tracker — Mobile

Expo + React Native + TypeScript. Tabs: Clock · Shifts · History · Profile.

## Setup

```bash
npm install
cp .env.example .env
# edit EXPO_PUBLIC_API_URL if needed
npm start
```

Keep the Fastify backend running on port 3000. Scan the QR code with Expo Go, or press `a` / `i` for an emulator.

### API URL tips

| Where you run the app | Typical `EXPO_PUBLIC_API_URL` |
|------------------------|------------------------------|
| iOS simulator | `http://localhost:3000` |
| Android emulator | `http://10.0.2.2:3000` |
| Physical phone (Expo Go) | `http://YOUR_LAN_IP:3000` (same Wi‑Fi as the PC) |

Restart Expo after changing `.env`.

## Demo login

| Email | Password |
|-------|----------|
| `employee1@orderking.local` | `Password123!` |

Login fields start empty — type the demo credentials above. New employees can **Create account** from Login. **Forgot password** asks the API to send a Supabase reset email. Demo `@orderking.local` addresses are not real inboxes, so no message will arrive there. If Supabase rate-limits or cannot send, the app shows that error instead of a fake success.

## What works in this step

- Login → JWT in SecureStore (localStorage on web)
- Register (name, email, password) → lands on Clock
- Forgot password (email only; no session created)
- Auto-logout when the JWT `exp` is in the past (bootstrap, timer, app resume). A 401 still clears the session.
- Clock tab: clock in / start+end break / clock out + live timer
- Clock: today’s **planned vs actual** + break-rule hint (`GET /breaks/rules`)
- Shifts tab: upcoming/now first, then past — date, start, end, location (`GET /shifts/my`)
- History tab: entries grouped by **UTC week (Monday)** then **local day**, In/Out, status, break + worked minutes
- History: each week’s closed hours vs `weeklyTargetHours`, overtime when over target
- First load on Clock / Shifts / History / Profile shows skeleton placeholders
- Profile: avatar, role, weekly target, account details, pull-to-refresh, log out

## Structure

```
App.tsx                      # Auth gate: Login / Register / Forgot or Tabs
src/
  context/auth-context.tsx   # token + user; session expiry timer
  hooks/                     # clock + list loaders
  screens/                   # UI only
  api/                       # HTTP helpers (auth, shifts, time-entries)
  lib/jwt.ts                 # read JWT exp (API still verifies signature)
  ui/                        # AppButton, AuthShell, Skeleton, …
  theme/tokens.ts            # colors / type / spacing
  navigation/root-tabs.tsx   # bottom tabs
```

## React vs React Native (quick)

Same React ideas (components, props, state). Different UI tags: `View` / `Text` / `Pressable` instead of `div` / `p` / `button`. Styles use `StyleSheet`, not CSS files. Expo is the toolkit (like Vite for web).
