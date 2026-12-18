# OrderKing Time Tracker — Mobile

Expo + React Native + TypeScript. Tabs: Clock · Shifts · History · Profile.

## Setup

```bash
npm install
cp .env.example .env
npm start
```

Scan the QR code with Expo Go, or press `a` for Android emulator.

## Structure

```
App.tsx                 # NavigationContainer
src/
  navigation/           # bottom tabs
  screens/              # Clock, Shifts, History, Profile
  api/                  # client + domain helpers
  lib/secure-store.ts   # JWT storage
  hooks/ components/ types/ utils/
```

## React vs React Native (quick)

Same React ideas (components, props, state). Different UI tags: `View`/`Text`/`Pressable` instead of `div`/`p`/`button`. Expo is the toolkit (like Vite for web).
