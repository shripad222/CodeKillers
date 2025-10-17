# Mobile App (Expo) – API Connection

This app calls the Next.js API running in `../webapp`.

Configure the API base URL via env:

1. Create `.env.development` in this folder (already added):

```
EXPO_PUBLIC_API_URL=http://localhost:3000
```

Tips:
- Android emulator: `http://10.0.2.2:3000`
- iOS simulator: `http://localhost:3000`
- Real device on Wi‑Fi: `http://<your_lan_ip>:3000`

Start servers in two terminals:

1) In `webapp`:
	- Dev on all interfaces for device access: `npm run dev:lan`
2) In `mobapp/mobapp`:
	- Start Expo: `npm start`

The client reads `EXPO_PUBLIC_API_URL` and falls back to `app.json > extra.API_BASE_URL` or `http://localhost:3000`.

MobApp (Expo) for Smart Blood Platform

Overview
- Expo Router app that talks to your existing Next.js backend in `webapp`.
- Uses JWT Bearer tokens from a new endpoint: `/api/auth/mobile-login`.

Setup
1) Ensure the Next.js app is running locally on port 3000.
2) Update `app.json` extra.API_BASE_URL if your backend URL differs.

Run (Windows PowerShell)
```
cd C:\Users\shrey\Downloads\infofest650pm\mobapp
npm start
```

Auth
- Login via the mobile login screen. It calls `/api/auth/mobile-login` and stores the token securely.
- API client sends `Authorization: Bearer <token>` to protected routes.

Screens
- Auth: login, signup
- Tabs: Dashboard, Requests, Inventory, Map
