# Rafiq

A pet-care app for Algeria — find a guardian to watch your pet, report a stray, or browse animals waiting for adoption. Built with Expo, mobile-only (Android/iOS), French UI.

See `Rafiq_Vision_and_Build_Plan.md` for the long-term vision, and `docs/superpowers/specs/` / `docs/superpowers/plans/` for the design specs and implementation plans behind each feature slice.

## Features

- **Explorer** — a free-roam map (MapLibre, custom pastel style) centered on your location, with guardian listings as pins. Tap a pin for a preview card, then view full details and request a booking.
- **Adoption** — browse adoption listings and stray reports; owners and shelters can post.
- **Signaler** — report a stray in one screen: photo, location, condition.
- **Réservations** — bookings in both directions, per-booking chat, post-stay reviews.
- **Profil** — local account switching (no passwords), pets, guardian listing management.

All data is stored on-device (Zustand + AsyncStorage) — there is no backend yet.

## Stack

- Expo SDK 57 (managed workflow), Expo Router, TypeScript
- Zustand v5 with AsyncStorage persistence, behind a repository layer (`src/repo/`)
- MapLibre GL JS running inside a WebView (`src/components/RafiqMap.tsx`) — no API key, no billing account
- expo-location for geolocation, react-native-reanimated for motion
- jest-expo for tests

**Mobile-only.** The app does not run in a browser — use an Android emulator/device or iOS simulator/device.

## Get started

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** (Android or iOS) or press `a` / `i` to launch an emulator/simulator. No dev-client build is required — every native module used here (WebView, location, image picker, etc.) is included in Expo Go.

## Testing

```bash
npm test        # jest
npx tsc --noEmit # typecheck
```

## Project structure

- `app/` — screens and navigation (Expo Router, file-based)
- `src/repo/` — all data mutations go through here; screens never touch the store directly
- `src/store/` — the Zustand store and persistence
- `src/components/` — shared UI, including the map component
- `src/i18n/` — French strings (`fr.ts`), accessed via `t()`
- `src/seed/` — demo data seeded on first launch, resettable from Profil in dev
