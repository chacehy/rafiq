# Rafiq — Map Foundation (Spec A) — Design Spec

**Date:** 2026-07-06
**Scope:** Retrofit guardian discovery (Explorer) from a filtered list into a free-roam, VTC-style map (Yassir/Uber pattern): the user's live location, guardian listings as pins, tap-to-preview. Establishes the reusable map component and platform pivot that the vet network (Spec B, follow-on) will build on top of.

**Supersedes:** the original MVP design spec's "Out of scope: maps SDK (location is text + stored coordinates)" line — that decision is reversed here, deliberately, per user direction.

---

## 1. Goal

Explorer becomes a full-screen native map, centered on the user's current location, with every guardian listing rendered as a pin. Free pan/zoom. Tapping a pin surfaces a compact preview card (photo, name, price, distance) that opens into the existing listing-detail screen unchanged.

**In scope:** Explorer map retrofit, geolocation, one reusable map component, the platform pivot to mobile-only.
**Out of scope (this spec):** vet accounts/clinics/booking (Spec B — sequenced right after this one, reuses the map component built here), strays/adoption maps (not requested; the same component generalizes to them later if asked), marker clustering (deferred — seed data is a handful of pins, not needed yet), real-time location updates of *other* parties (guardians' pins are static listing coordinates, not live-tracked positions).

## 2. Platform pivot: mobile-only

This project has been built and verified via `expo start --web` up to this point. That stops here, project-wide, not just for this feature:

- `app.json` — restrict `expo.platforms` to `["ios", "android"]`.
- `package.json` — remove `react-native-web`, `react-dom`, and the `web` script.
- Verification moves from the web-bundle curl check to an Android emulator (see §7).

## 3. Stack additions

- **`expo-maps`** — native map view (`AppleMaps` on iOS, `GoogleMaps` on Android). Alpha package, **not available in Expo Go** — requires a custom dev client.
- **`expo-location`** — foreground permission request, current position, no background tracking needed.
- A custom **dev client** build via `npx expo run:android`, run against a local Android emulator (SDK already present on this machine; `ANDROID_HOME` gets set as part of implementation).

iOS is not built or tested in this spec (no Mac / Apple Developer account available) — the code is written platform-generically (`expo-maps` exposes both `AppleMaps` and `GoogleMaps` components behind one API) but only the Android path is verified.

## 4. Data model

`GuardianListing` gains coordinates:

```ts
export interface GuardianListing extends BaseEntity {
  // ...existing fields unchanged
  latitude: number;
  longitude: number;
}
```

Seed data (`src/seed/seed.ts`) is updated with real coordinates for each seeded listing's neighborhood (Hydra, Bab Ezzouar, Oran, Constantine), replacing the current city-only strings for map placement. `city` stays as a display string.

## 5. Explorer screen (map-primary)

- Full-screen `expo-maps` view as the screen root, replacing the `FlatList`.
- On mount: request foreground location permission via `expo-location`. Granted → center map on the user's coordinates, render a "you are here" marker. Denied/unavailable → fall back to a fixed Algiers center point (no error dialog — silent, sensible default).
- Species and date-range filters remain as a floating overlay row pinned to the top of the map (existing `Chip`/`TextField` components, restyled to sit on glass/hairline surfaces over the map rather than a scroll list). The manual city-text filter is dropped — geolocation replaces "search by city."
- Each filtered `GuardianListing` renders as a pin at its coordinates.
- Tapping a pin opens a compact preview card anchored above it: photo, guardian name, price/night, distance from the user (see §6). A "Voir les détails" button pushes to the existing `explorer/[id].tsx` route — that screen is unchanged.
- Map is fully free — pan and zoom are never constrained to the filtered results.

## 6. Distance calculation

Plain haversine formula (no new dependency) in `src/repo/geo.ts`:

```ts
export function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }): number
```

Displayed on each pin's preview card as `"2.3 km"`, formatted to one decimal.

## 7. Testing / verification

- **Unit (Jest, unchanged runner):** `distanceKm` gets a table test against known coordinate pairs; listing coordinate validation (if any) tested the same way as existing repo functions.
- **Device verification (new):** `npx expo run:android` builds the dev client against a local Android emulator, which I drive directly (launch, screenshot, tap) to confirm the map renders, permission prompt appears, pins are positioned correctly, and the preview card → detail screen handoff works. This replaces the web-bundle curl check used on every prior task.
- `tsc --noEmit` continues to run as before.

## 8. Error handling & edge cases

- Location permission denied → silent fallback to Algiers center, no blocking error state.
- Emulator without a mocked location → same fallback path (Algiers center); this is expected and not a bug during verification.
- No listings within the visible map bounds → map simply shows no pins (no empty-state overlay needed; user can pan to find results, consistent with "free to explore").
- Missing/invalid coordinates on a listing (shouldn't happen once seed data is fixed, but defensively) → listing is excluded from map rendering rather than crashing.

## 9. Known simplifications (deliberate)

- No marker clustering — dataset is small (seed scale), and `expo-maps`' alpha API doesn't offer a documented built-in clustering primitive; revisit if/when listing volume grows.
- No live tracking of guardians' positions — pins are static listing coordinates, not device-tracked locations.
- iOS untested — code path exists via `expo-maps`'s cross-platform API, but only Android is built and verified in this pass.
