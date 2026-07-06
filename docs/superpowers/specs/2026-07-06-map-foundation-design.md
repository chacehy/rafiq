# Rafiq — Map Foundation (Spec A) — Design Spec

**Date:** 2026-07-06 (rev 3: theme pivot to warm pastel light "Mediterranean morning"; map engine pivot to MapLibre-in-WebView after Google's billing prepayment proved unacceptable)
**Scope:** Retrofit guardian discovery (Explorer) from a filtered list into a free-roam, VTC-style map (Yassir/Uber pattern): the user's live location, guardian listings as pins, tap-to-preview. Establishes the reusable map component and platform pivot that the vet network (Spec B, follow-on) will build on top of. Carries the app-wide visual pivot to a friendly/playful/cute light theme (§6).

**Supersedes:** (a) the original MVP spec's "no maps SDK" line, and (b) the original **dark OLED direction entirely** — the user reconsidered; black read ominous against the app's hopeful, cute soul. Light is now the only theme.

---

## 1. Goal

Explorer becomes a full-screen map, centered on the user's current location, with every guardian listing rendered as a pin. Free pan/zoom. Tapping a pin surfaces a compact preview card (photo, name, price, distance) that opens the existing listing-detail screen unchanged.

**In scope:** Explorer map retrofit, geolocation, one reusable map component, mobile-only pivot, the app-wide theme pivot (§6).
**Out of scope:** vet accounts/clinics/booking (Spec B, reuses this map component), strays/adoption maps, marker clustering (seed-scale data), live tracking of other parties (guardian pins are static listing coordinates).

## 2. Platform pivot: mobile-only

- `app.json` — restrict `expo.platforms` to `["ios", "android"]`.
- `package.json` — remove `react-native-web`, `react-dom`, and the `web` script.
- Verification moves to an Android emulator (§8).

## 3. Map stack: MapLibre GL in a WebView

**Decision:** the map renders inside a `react-native-webview` running **MapLibre GL JS** (Leaflet's modern vector-tile sibling) with free, keyless vector tiles (e.g. OpenFreeMap). Chosen over expo-maps because Google Maps Platform requires a billing account with a prepayment — rejected — and over raster Leaflet because vector tiles take a **custom style JSON**, giving exact palette control so the map matches the app instead of looking stock.

- **No API key, no billing, no dev client** — `react-native-webview` and `expo-location` are both Expo Go-compatible, so the whole feature runs via `npx expo start` + Expo Go on the emulator. The Android SDK on this machine is used for the emulator only; `ANDROID_HOME` gets set during implementation.
- **`expo-location`** — foreground permission + current position; no background tracking.
- **Upgrade path (explicit promise):** all map rendering hides behind one component, `RafiqMap`, with an engine-agnostic interface — screens pass `{ center, userLocation, pins: [{ id, latitude, longitude, photoUri, priceLabel }], onPinPress }` and never know what renders inside. Swapping the internals to expo-maps later (if native gesture feel is ever worth the Google billing setup) touches exactly one component; screens, repos, data model, seed, filters, and distance logic are untouched by design.
- **Bridge:** pin taps post messages from the WebView to React Native; all interactive chrome (preview card, filters) is native RN. The WebView is a pure map canvas. Required tile attribution renders as a small dim line inside the canvas.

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
- **Persist migration:** persist `version` bumps 1 → 2 with a `migrate` that resets to `initialDBState` (old persisted listings lack coordinates; at demo stage a clean reseed is honest, and `seedIfNeeded` re-runs automatically). This adds the migration hook the earlier code review flagged as missing.

## 5. Explorer screen (map-primary)

- Full-screen `RafiqMap` as the screen root, replacing the `FlatList`.
- **Map styling:** custom MapLibre style JSON derived from the app palette (§6) — warm milk ground, pale sand roads, sea-glass water, dimmed espresso labels, POI clutter hidden so listing pins are the only stars. The map must read as *Rafiq's* map, not a stock web map.
- **On mount:** request foreground location permission. Granted → center on user, show the "you are here" marker. Denied/unavailable → silent fallback to a fixed Algiers center. No error dialogs.
- **"You are here" marker (signature element):** an apricot `paw-outline` glyph inside a softly pulsing blush halo (CSS keyframe animation — trivially supported in this stack). *Your paw on the map.*
- **Listing pins:** circular guardian-photo markers (HTML/CSS) with a 2px white ring and soft blush shadow, small price pill beneath ("1 800 DA"). Pins drop in with a small staggered bounce on first load.
- **Filters:** species chips float in a row over the top of the map; the date-range filter collapses into a single pill that expands the two date fields. The manual city-text filter is dropped — geolocation replaces "search by city."
- **Pin tap → preview card:** native RN card springs up from the bottom — photo, guardian name, price/night, distance ("2,3 km"), "Voir les détails" button pushing to the existing `explorer/[id].tsx` (unchanged). Card radius 24.
- Map is fully free — pan/zoom never constrained to filtered results.

## 6. Visual direction pivot: "Mediterranean morning"

Full app-wide theme replacement — dark OLED is dropped. Whitewashed-Algiers warmth: pastel, hopeful, cute — but *of somewhere*, not the generic cream-and-terracotta template.

**New token palette (`src/theme.ts`):**

| Token | Value | Role |
|---|---|---|
| `bg` | `#FAF6F0` | warm milk ground |
| `surface` | `#FFFFFF` | cards |
| `surfaceHigh` | `#F3ECE2` | inputs, wells |
| `border` | `#EBE2D6` | sand hairlines |
| `text` | `#3E332C` | espresso (never pure black) |
| `textDim` | `#9C8F83` | latte |
| `accent` | `#F0A47E` | apricot — primary actions |
| `accentDim` | `#F6D9C7` | pale apricot — selected chips |
| `blush` | `#F3C1B6` | affection: paw halo, favorites |
| `danger` | `#D97E6A` | soft clay |
| `success` | `#7FA98D` | sea-glass |

**What carries over unchanged from the cuteness direction:** hairline borders (now sand-on-milk), generous radii (cards 20, feature/preview cards 24 via new `radius.xl`), pill buttons (`borderRadius: 999`), springy pressables (press → scale 0.96, spring back; Reanimated; reduced-motion respected), the scarce paw motif (Ionicons `paw-outline` in empty states + the map user-marker, nowhere else), no emoji ever, affectionate Algerian-French microcopy pass over `fr.ts` ("Demande envoyée ! Croisons les pattes.", "Personne à câliner pour l'instant").

**Mechanical notes:** button-primary text becomes espresso on apricot (was black on sand); `app.json` `userInterfaceStyle` → `light`, splash/adaptive-icon backgrounds → milk; audit for hardcoded `#000`/`'#fff'` literals outside the token file (Avatar text, Button text) and re-point them at tokens. No shadow rule relaxes slightly: soft, very-low-alpha blush shadows are permitted on floating map elements only (pins, preview card) where hairlines alone can't separate content from a busy map beneath.

## 7. Distance calculation

Plain haversine (no new dependency) in `src/repo/geo.ts`:

```ts
export function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }): number
```

Shown on the preview card as `"2,3 km"` (French decimal comma), one decimal.

## 8. Testing / verification

- **Unit (Jest, unchanged runner):** `distanceKm` table test against known coordinate pairs; migration test (v1 persisted shape → v2 resets and reseeds).
- **Device verification:** Android emulator running **Expo Go** (no dev-client build needed), driven directly (launch, screenshot, tap): map renders with the custom pastel style, permission prompt appears, pins sit at correct coordinates, preview card → detail handoff works, springs animate. Replaces the web-bundle curl check permanently.
- `tsc --noEmit` as before.

## 9. Error handling & edge cases

- Location permission denied → silent Algiers-center fallback.
- Emulator without a mocked location → same fallback; expected during verification.
- Offline / tile fetch failure → the WebView shows the milk background; pins still render at their coordinates (they're DOM, not tiles); no crash, no error dialog.
- No listings in visible bounds → no pins, no overlay; user pans freely.
- Listing with missing/invalid coordinates (defensive) → excluded from rendering, never a crash.

## 10. Known simplifications (deliberate)

- WebView gesture feel is very good but not native-GPU silky — the accepted trade for zero billing/keys/dev-client; the `RafiqMap` interface keeps the expo-maps upgrade a contained one-component swap.
- No marker clustering; no live guardian tracking.
- iOS untested (Android emulator is the verified target); the WebView stack is inherently cross-platform, so risk is low.
- Single light theme only; the token system leaves a night mode re-addable as its own future task.
