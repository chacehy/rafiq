# Rafiq — Map Foundation (Spec A) — Design Spec

**Date:** 2026-07-06 (revised same day: expo-maps doc facts, "warm den at night" visual direction)
**Scope:** Retrofit guardian discovery (Explorer) from a filtered list into a free-roam, VTC-style map (Yassir/Uber pattern): the user's live location, guardian listings as pins, tap-to-preview. Establishes the reusable map component and platform pivot that the vet network (Spec B, follow-on) will build on top of. Also carries an app-wide "friendly, playful, cute" visual pass (§6) requested alongside this work.

**Supersedes:** the original MVP design spec's "Out of scope: maps SDK (location is text + stored coordinates)" line — that decision is reversed here, deliberately, per user direction.

---

## 1. Goal

Explorer becomes a full-screen native map, centered on the user's current location, with every guardian listing rendered as a pin. Free pan/zoom. Tapping a pin surfaces a compact preview card (photo, name, price, distance) that opens into the existing listing-detail screen unchanged.

**In scope:** Explorer map retrofit, geolocation, one reusable map component, the platform pivot to mobile-only, the app-wide cuteness pass (§6).
**Out of scope (this spec):** vet accounts/clinics/booking (Spec B — sequenced right after this one, reuses the map component built here), strays/adoption maps (the component generalizes to them later if asked), marker clustering (seed-scale data doesn't need it), real-time tracking of *other* parties (guardian pins are static listing coordinates, not live positions).

## 2. Platform pivot: mobile-only

This project was built and verified via `expo start --web` up to this point. That stops here, project-wide:

- `app.json` — restrict `expo.platforms` to `["ios", "android"]`.
- `package.json` — remove `react-native-web`, `react-dom`, and the `web` script.
- Verification moves from the web-bundle curl check to an Android emulator (see §8).

## 3. Stack additions & prerequisites

- **`expo-maps`** — native map (`GoogleMaps` on Android, `AppleMaps` on iOS). Alpha package; **not available in Expo Go** — requires a custom dev client.
- **`expo-location`** — foreground permission + current position. No background tracking.
- **Dev client** built locally via `npx expo run:android` against the Android SDK already installed on this machine (`%LOCALAPPDATA%\Android\Sdk`; `ANDROID_HOME` gets set during implementation).

**Confirmed against the pinned v57 docs (https://docs.expo.dev/versions/v57.0.0/sdk/maps/):**
- Android **requires a Google Maps API key**: a Google Cloud project with *Maps SDK for Android* enabled, key placed in `app.json` under `android.config.googleMaps.apiKey`. **User-side prerequisite** — the user creates the Cloud project/key (native SDK usage is free; Google requires a billing account on the project). Implementation blocks on this key existing.
- **Custom marker icons are supported** on Android (`icon` prop, custom image) — the marker designs in §5 are feasible. Exact image-ref mechanics are a planning-time detail.
- **Custom dark styling is supported**: `colorScheme: DARK` plus `properties.mapStyleOptions.json` (full Google map-style JSON) on Android; `colorScheme` on iOS.

iOS is not built or tested in this spec (no Mac / Apple Developer account). Code is written against expo-maps' cross-platform surface where practical, but only the Android path is verified, and the marker/styling APIs differ per platform (AppleMaps uses annotations/`systemImage`) — iOS marker parity is explicitly deferred.

## 4. Data model & migration

`GuardianListing` gains coordinates:

```ts
export interface GuardianListing extends BaseEntity {
  // ...existing fields unchanged
  latitude: number;
  longitude: number;
}
```

- Seed data gets real coordinates per seeded neighborhood (Hydra, Bab Ezzouar, Oran, Constantine). `city` stays as a display string.
- **Persist migration:** the store's persist `version` bumps 1 → 2 with a `migrate` that resets to `initialDBState` (old persisted listings lack coordinates; at demo stage a clean reseed is the honest move, and `seedIfNeeded` re-runs automatically). This finally adds the migration hook the code review flagged.

## 5. Explorer screen (map-primary)

- Full-screen `expo-maps` view as the screen root, replacing the `FlatList`.
- **Map styling:** `colorScheme: DARK` + a custom style JSON derived from the app palette — near-black geometry (`#0A0A0A`), roads `#1F1F1F`, labels `#8A8A8A`, most POI markers hidden so listing pins are the only stars. The map must read as *this app's* map, not Google's generic dark theme.
- **On mount:** request foreground location permission (`expo-location`). Granted → center on user, show the "you are here" marker. Denied/unavailable → silent fallback to a fixed Algiers center. No error dialogs.
- **"You are here" marker (signature element):** not a blue dot — an accent-sand `paw-outline` glyph inside a softly pulsing blush halo. *Your paw on the map.*
- **Listing pins:** circular guardian-photo markers ringed with a 2px warm-sand border, small price pill beneath ("1 800 DA"). On first load, pins drop in with a small staggered spring bounce.
- **Filters:** species chips float in a row pinned over the top of the map (existing `Chip` component on a hairline surface). The date-range filter collapses into a single pill button that expands the two date fields. The manual city-text filter is dropped — geolocation replaces "search by city."
- **Pin tap → preview card:** springs up from the bottom edge — photo, guardian name, price/night, distance ("2,3 km"), and a "Voir les détails" button pushing to the existing `explorer/[id].tsx` (unchanged). Card radius 24px.
- Map is fully free — pan/zoom never constrained to the filtered results.

## 6. Visual direction evolution: "warm den at night"

App-wide pass, requested alongside the map. The OLED-black identity **stays**; cuteness comes from shape, motion, and language — not brightness:

- **Shape:** `Button` goes fully pill (`borderRadius: 999`); preview/feature cards may use a new `radius.xl = 24`. Existing 20px cards stay.
- **Motion:** one shared springy pressable (Reanimated, already installed): press → scale 0.96, spring back. Applied to `Button` and `Chip`. Tab icons get a tiny scale bounce on select. Reduced-motion setting respected (springs collapse to instant).
- **Paw motif:** Ionicons `paw-outline` only (no-emoji rule stands). Big dim paw in every `EmptyState`; paw as the map's user marker; nothing else — the motif stays scarce so it stays charming.
- **Color:** exactly one new token — `blush: '#C98A7D'` for affection moments (paw halo, favorites later). No other palette changes.
- **Microcopy:** warm the French across `fr.ts` — e.g. booking sent → "Demande envoyée ! Croisons les pattes." ; empty pets → "Personne à câliner pour l'instant" ; keep it Algeria-local, never translated boilerplate. A single copy-editing pass over the existing dictionary, not a rewrite.

## 7. Distance calculation

Plain haversine (no new dependency) in `src/repo/geo.ts`:

```ts
export function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }): number
```

Shown on the preview card as `"2,3 km"` (French decimal comma), one decimal.

## 8. Testing / verification

- **Unit (Jest, unchanged runner):** `distanceKm` table test against known coordinate pairs; migration test (v1 persisted shape → v2 resets and reseeds).
- **Device verification (new):** `npx expo run:android` builds the dev client on a local emulator, which I drive directly (launch, screenshot, tap) to confirm: map renders with the custom dark style, permission prompt appears, pins sit at correct positions, preview card → detail handoff works, springs animate. Replaces the web-bundle curl check permanently.
- `tsc --noEmit` as before.

## 9. Error handling & edge cases

- Location permission denied → silent Algiers-center fallback.
- Emulator without a mocked location → same fallback; expected during verification, not a bug.
- No listings in the visible bounds → no pins, no overlay; the user pans freely ("free to explore").
- Listing with missing/invalid coordinates (defensive) → excluded from map rendering, never a crash.
- Missing Google Maps API key at build time → implementation halts at the prerequisite step with clear instructions; the app is not built keyless.

## 10. Known simplifications (deliberate)

- No marker clustering (seed-scale data; expo-maps alpha has no documented clustering primitive).
- No live guardian tracking — pins are static listing coordinates.
- iOS untested and marker parity deferred (platform APIs differ; Android is the verified target).
- expo-maps is alpha — breaking changes between SDK releases are a accepted risk, contained inside the one reusable map component so churn stays local.
