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

## What works in this step

- Login → JWT in SecureStore
- Clock tab: clock in / start+end break / clock out + live timer
- Profile: name/email + log out
- Shifts / History tabs are still placeholders

## Structure

```
App.tsx                      # Auth gate: Login or Tabs
src/
  context/auth-context.tsx   # token + user (who is logged in)
  hooks/use-clock-session.ts # clock business logic
  screens/                   # UI only
  api/                       # HTTP helpers
  lib/secure-store.ts        # JWT storage
  navigation/root-tabs.tsx   # bottom tabs
```

## React vs React Native (quick)

Same React ideas (components, props, state). Different UI tags: `View` / `Text` / `Pressable` instead of `div` / `p` / `button`. Styles use `StyleSheet`, not CSS files. Expo is the toolkit (like Vite for web).
