# Rafiq Map Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Explorer into a free-roam VTC-style map (user location + guardian pins + tap-to-preview) and flip the whole app to the warm pastel "Mediterranean morning" theme, per `docs/superpowers/specs/2026-07-06-map-foundation-design.md`.

**Architecture:** The map is MapLibre GL JS running inside a `react-native-webview` (no API keys, no billing, Expo Go-compatible), hidden behind one engine-agnostic `RafiqMap` component. Screens pass pins and callbacks; the WebView is a pure canvas styled by a custom vector style JSON matching the app palette. All interactive chrome (filters, preview card) is native RN.

**Tech Stack:** Expo SDK 57 (managed), Expo Router, Zustand v5 + AsyncStorage persist, react-native-webview, MapLibre GL JS (CDN) + OpenFreeMap tiles, expo-location, Reanimated 4, jest-expo (Jest 29).

## Global Constraints

- **AGENTS.md rule:** read https://docs.expo.dev/versions/v57.0.0/ for any Expo API you're unsure of before writing code.
- **All npm installs use `--legacy-peer-deps`** (peer conflicts otherwise). For Expo packages: `npx expo install <pkg> -- --legacy-peer-deps`.
- **Mobile-only:** no web platform anywhere after Task 1. Never re-add `react-native-web`.
- **Zustand v5 has no selector equality caching:** any `useDB` selector that allocates (`.filter()`, spread, `.map()`) MUST be wrapped in `useShallow` from `'zustand/react/shallow'`, or select primitives/stable references.
- **Palette:** only the tokens in Task 2. Never hardcode hex colors in screens/components (map style JSON and mapHtml CSS are the one sanctioned exception — the WebView can't import the theme).
- **Icons:** Ionicons `-outline` variants only. Never emoji or text glyphs. Inside the WebView, inline SVG only.
- **French copy** lives only in `src/i18n/fr.ts`, accessed via `t()`.
- **Verify loop per task:** `npm test` → `npx tsc --noEmit` → commit. (The old web-bundle curl check is dead; device verification happens in Task 9.)
- **Commits end with:** `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`
- If `npx tsc --noEmit` fails on route types after adding/removing routes, regenerate by running `CI=1 npx expo start --port 8097` for ~15 seconds, then kill it.

---

### Task 1: Mobile-only pivot

Remove the web platform. The app is Android/iOS only from here.

**Files:**
- Modify: `app.json`
- Modify: `package.json`

**Interfaces:**
- Consumes: nothing.
- Produces: a project with no web target; later tasks assume `react-native-web` is gone.

- [ ] **Step 1: Edit app.json** — add a `platforms` key and delete the `web` block. Inside the `"expo"` object, add after `"scheme": "rafiq",`:

```json
    "platforms": ["ios", "android"],
```

and delete this entire block (including its comma):

```json
    "web": {
      "output": "static",
      "favicon": "./assets/images/favicon.png"
    },
```

- [ ] **Step 2: Remove web deps and script**

Run: `npm uninstall react-native-web react-dom --legacy-peer-deps`

Then in `package.json` delete the line `"web": "expo start --web",` from `scripts`.

- [ ] **Step 3: Verify tests still pass**

Run: `npm test`
Expected: PASS (all suites). **Contingency:** if jest-expo errors about a missing `react-dom`, reinstall it as a devDependency only: `npm i -D react-dom@19.2.3 --legacy-peer-deps` and re-run.

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: drop web platform — Rafiq is mobile-only"
```

---

### Task 2: "Mediterranean morning" theme flip

Replace the dark palette with the pastel light palette everywhere tokens are defined, and fix the few hardcoded hexes outside the token file.

**Files:**
- Modify: `src/theme.ts` (full replacement)
- Modify: `src/repo/users.ts:6` (avatar colors)
- Modify: `src/components/ui.tsx` (two hardcoded hexes)
- Modify: `app.json` (light colors)

**Interfaces:**
- Consumes: nothing.
- Produces: `colors` gains `blush: '#F3C1B6'`; `radius` gains `xl: 24`. All later tasks reference these.

- [ ] **Step 1: Replace `src/theme.ts` entirely:**

```ts
export const colors = {
  bg: '#FAF6F0',        // warm milk ground
  surface: '#FFFFFF',   // cards
  surfaceHigh: '#F3ECE2', // inputs, wells
  border: '#EBE2D6',    // sand hairlines
  text: '#3E332C',      // espresso — never pure black
  textDim: '#9C8F83',   // latte
  accent: '#F0A47E',    // apricot — primary actions
  accentDim: '#F6D9C7', // pale apricot — selected chips
  blush: '#F3C1B6',     // affection: paw halo, favorites
  danger: '#D97E6A',    // soft clay
  success: '#7FA98D',   // sea-glass
};
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 10, md: 16, lg: 20, xl: 24 };
```

- [ ] **Step 2: Pastel avatar colors** — in `src/repo/users.ts` replace the `AVATAR_COLORS` line with:

```ts
const AVATAR_COLORS = ['#F0A47E', '#A8C3B1', '#A9BCD4', '#D4A9C0', '#E3C08D'];
```

- [ ] **Step 3: Fix hardcoded hexes in `src/components/ui.tsx`.**

In `Button`, replace `<Text style={[styles.btnText, variant === 'primary' && { color: '#000' }]}>` with:

```tsx
      <Text style={styles.btnText}>{title}</Text>
```

(espresso `colors.text` from `btnText` works on apricot, white, and clay alike — check `btnText` still reads `color: colors.text`).

In `Avatar`, replace `color: '#000'` with `color: '#FFFFFF'` (white initials on pastel discs).

- [ ] **Step 4: app.json light colors.** Set `"userInterfaceStyle": "light"`, `"backgroundColor": "#FAF6F0"`, adaptiveIcon `"backgroundColor": "#FAF6F0"`, and in the `expo-splash-screen` plugin options `"backgroundColor": "#FAF6F0"`.

- [ ] **Step 5: Audit for stray hexes**

Run: `npx tsc --noEmit` then grep: search `app/` and `src/` for the pattern `#[0-9A-Fa-f]{3,8}` excluding `src/theme.ts`. Expected remaining matches: only `ui.tsx`'s `'#FFFFFF'` avatar text (sanctioned). Re-point anything else at tokens.

- [ ] **Step 6: Run tests**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: Mediterranean morning — warm pastel light theme"
```

---

### Task 3: Springy cuteness — SpringPressable, paw empty states, tab bounce

**Files:**
- Create: `src/components/SpringPressable.tsx`
- Modify: `src/components/ui.tsx` (Button + Chip use SpringPressable; Button goes pill; EmptyState gets a paw)
- Modify: `app/(tabs)/_layout.tsx` (tab icon bounce)

**Interfaces:**
- Consumes: `colors`, `spacing`, `radius` from Task 2.
- Produces: `SpringPressable` — drop-in `Pressable` replacement with a press-squish spring. Task 8 uses it.

- [ ] **Step 1: Create `src/components/SpringPressable.tsx`:**

```tsx
import React from 'react';
import { Pressable, PressableProps } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, useReducedMotion } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function SpringPressable({ children, style, ...props }: PressableProps & { children?: React.ReactNode }) {
  const scale = useSharedValue(1);
  const reduced = useReducedMotion();
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      {...props}
      onPressIn={(e) => { if (!reduced) scale.value = withSpring(0.96, { damping: 15, stiffness: 400 }); props.onPressIn?.(e); }}
      onPressOut={(e) => { if (!reduced) scale.value = withSpring(1, { damping: 15, stiffness: 400 }); props.onPressOut?.(e); }}
      style={[animatedStyle, style as object]}
    >
      {children}
    </AnimatedPressable>
  );
}
```

- [ ] **Step 2: Wire it into `src/components/ui.tsx`.**

Add import: `import { SpringPressable } from './SpringPressable';`

In `Button`: change the outer `<Pressable` to `<SpringPressable` (closing tag too). Note: `SpringPressable` doesn't support the function-style `style={({pressed}) => ...}` — replace Button's style prop with a plain array and keep the disabled dim:

```tsx
export function Button({
  title, onPress, variant = 'primary', disabled,
}: { title: string; onPress: () => void; variant?: 'primary' | 'ghost' | 'danger'; disabled?: boolean }) {
  return (
    <SpringPressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        variant === 'primary' && { backgroundColor: colors.accent },
        variant === 'ghost' && { backgroundColor: colors.surfaceHigh, borderWidth: 1, borderColor: colors.border },
        variant === 'danger' && { backgroundColor: colors.danger },
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text style={styles.btnText}>{title}</Text>
    </SpringPressable>
  );
}
```

In `styles`: change `btn` to a pill — `borderRadius: 999` (was `radius.md`). In `Chip`: change its `<Pressable` to `<SpringPressable` (same import), style prop stays (it's already a plain array).

In `EmptyState`, add a paw above the title:

```tsx
export function EmptyState({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <View style={styles.empty}>
      <Ionicons name="paw-outline" size={44} color={colors.border} style={{ marginBottom: spacing.md }} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySub}>{subtitle}</Text> : null}
      {action ? <View style={{ marginTop: spacing.md }}>{action}</View> : null}
    </View>
  );
}
```

- [ ] **Step 3: Tab icon bounce.** Replace `app/(tabs)/_layout.tsx` entirely:

```tsx
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, withSpring, useReducedMotion } from 'react-native-reanimated';
import { colors } from '../../src/theme';
import { t } from '../../src/i18n';

function TabIcon({ name, color, size, focused }: { name: keyof typeof Ionicons.glyphMap; color: string; size: number; focused: boolean }) {
  const reduced = useReducedMotion();
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? 1 : withSpring(focused ? 1.12 : 1, { damping: 12, stiffness: 300 }) }],
  }));
  return <Animated.View style={style}><Ionicons name={name} color={color} size={size} /></Animated.View>;
}

const icon = (name: keyof typeof Ionicons.glyphMap) =>
  ({ color, size, focused }: { color: string; size: number; focused: boolean }) =>
    <TabIcon name={name} color={color} size={size} focused={focused} />;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textDim,
      }}
    >
      <Tabs.Screen name="explorer" options={{ title: t('tabs.explorer'), tabBarIcon: icon('search-outline') }} />
      <Tabs.Screen name="adoption" options={{ title: t('tabs.adoption'), tabBarIcon: icon('heart-outline') }} />
      <Tabs.Screen name="signaler" options={{ title: t('tabs.signaler'), tabBarIcon: icon('megaphone-outline') }} />
      <Tabs.Screen name="reservations" options={{ title: t('tabs.reservations'), tabBarIcon: icon('calendar-outline') }} />
      <Tabs.Screen name="profil" options={{ title: t('tabs.profil'), tabBarIcon: icon('person-outline') }} />
    </Tabs>
  );
}
```

(The tab icon callback's `color` arrives as `ColorValue`; if tsc complains, type the param `color: string` as above — expo-router's typing accepts it. If not, cast with `color as string` at the `<TabIcon>` call.)

- [ ] **Step 4: Verify**

Run: `npm test` → PASS. Run: `npx tsc --noEmit` → exit 0.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: springy pressables, paw empty states, tab bounce"
```

---

### Task 4: Warm microcopy pass

**Files:**
- Modify: `src/i18n/fr.ts`

**Interfaces:**
- Produces: new keys `explorer.dates`, `explorer.details`, `explorer.km` used by Task 8. Changed copy only otherwise.

- [ ] **Step 1: Apply these exact changes to `src/i18n/fr.ts`:**

| Key | New value |
|---|---|
| `booking.sent` | `'Demande envoyée ! Croisons les pattes.'` |
| `pets.empty` | `'Personne à câliner pour l’instant'` |
| `pets.emptySub` | `'Ajoutez votre premier compagnon'` (unchanged — verify present) |
| `explorer.empty` | `'Aucun gardien par ici… pour l’instant'` |
| `explorer.emptySub` | `'Élargissez la carte ou les filtres'` |
| `adoption.emptyAdoptions` | `'Personne n’attend de famille pour le moment'` |
| `stray.sent` | `'Signalement envoyé. Merci pour ce petit être.'` |
| `review.thanks` | `'Merci ! Votre avis fait des heureux.'` |

And **add** inside the `explorer` object:

```ts
    dates: 'Dates',
    details: 'Voir les détails',
```

Remove the now-unused `explorer.cityFilter` key (the city text filter dies in Task 8).

- [ ] **Step 2: Verify**

Run: `npm test` → PASS. Run: `npx tsc --noEmit` → exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/i18n/fr.ts
git commit -m "feat: warm Algerian-French microcopy pass"
```

---

### Task 5: Geo helpers (TDD)

**Files:**
- Create: `src/repo/geo.ts`
- Test: `src/repo/__tests__/geo.test.ts`

**Interfaces:**
- Produces: `distanceKm(a, b)` (both args `{ latitude: number; longitude: number }`, returns km as number), `formatKm(km: number): string` (French comma, one decimal, e.g. `'2,3 km'`), `ALGIERS_CENTER` constant. Tasks 6 and 8 consume all three.

- [ ] **Step 1: Write the failing test** — `src/repo/__tests__/geo.test.ts`:

```ts
import { distanceKm, formatKm, ALGIERS_CENTER } from '../geo';

test('distanceKm: zero for identical points', () => {
  expect(distanceKm(ALGIERS_CENTER, ALGIERS_CENTER)).toBe(0);
});

test('distanceKm: one degree of latitude is ~111.2 km', () => {
  const d = distanceKm({ latitude: 36, longitude: 3 }, { latitude: 37, longitude: 3 });
  expect(d).toBeGreaterThan(110.5);
  expect(d).toBeLessThan(111.8);
});

test('distanceKm is symmetric', () => {
  const a = { latitude: 36.7538, longitude: 3.0588 };
  const b = { latitude: 35.6971, longitude: -0.6308 };
  expect(distanceKm(a, b)).toBeCloseTo(distanceKm(b, a), 10);
});

test('formatKm: French decimal comma, one decimal', () => {
  expect(formatKm(2.34)).toBe('2,3 km');
  expect(formatKm(12)).toBe('12,0 km');
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npx jest src/repo/__tests__/geo.test.ts`
Expected: FAIL — cannot find module '../geo'.

- [ ] **Step 3: Implement `src/repo/geo.ts`:**

```ts
export interface LatLng { latitude: number; longitude: number; }

export const ALGIERS_CENTER: LatLng = { latitude: 36.7538, longitude: 3.0588 };

const R = 6371; // earth radius, km
const rad = (deg: number) => (deg * Math.PI) / 180;

export function distanceKm(a: LatLng, b: LatLng): number {
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatKm(km: number): string {
  return `${km.toFixed(1).replace('.', ',')} km`;
}
```

- [ ] **Step 4: Run tests**

Run: `npx jest src/repo/__tests__/geo.test.ts` → PASS. Then `npm test` → all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/repo/geo.ts src/repo/__tests__/geo.test.ts
git commit -m "feat: haversine distance + French km formatting"
```

---

### Task 6: Listing coordinates, seed geodata, persist v2 migration (TDD)

**Files:**
- Modify: `src/types.ts` (GuardianListing)
- Modify: `src/repo/listings.ts` (ListingInput)
- Modify: `src/store/db.ts` (version 2 + exported migrate)
- Modify: `src/seed/seed.ts` (real coordinates)
- Modify: `app/(tabs)/profil/listing.tsx` (capture device location on save)
- Modify: every test calling `upsertMyListing` (grep)
- Test: `src/repo/__tests__/migration.test.ts`

**Interfaces:**
- Consumes: `ALGIERS_CENTER` from Task 5.
- Produces: `GuardianListing.latitude/longitude: number` (required); `migrateDB(persisted: unknown, version: number): DBState`. Task 7/8 rely on listings having coordinates.

- [ ] **Step 1: Install expo-location and react-native-webview** (webview needed by Task 7; one install step):

Run: `npx expo install expo-location react-native-webview -- --legacy-peer-deps`
**Contingency:** if the `--` passthrough fails, read the versions expo suggests from its error/output and `npm i expo-location@<v> react-native-webview@<v> --legacy-peer-deps`.

- [ ] **Step 2: Write the failing migration test** — `src/repo/__tests__/migration.test.ts`:

```ts
import { migrateDB, initialDBState } from '../../store/db';

test('v1 persisted state (no listing coordinates) resets to initial state', () => {
  const v1 = { ...initialDBState, seeded: true, listings: [{ id: 'x' }] };
  expect(migrateDB(v1, 1)).toEqual(initialDBState);
});

test('v2 state passes through untouched', () => {
  const v2 = { ...initialDBState, seeded: true };
  expect(migrateDB(v2, 2)).toBe(v2);
});
```

Run: `npx jest src/repo/__tests__/migration.test.ts` → FAIL (migrateDB not exported).

- [ ] **Step 3: Types + repo + store.**

`src/types.ts` — extend `GuardianListing` (add the two fields before `city`):

```ts
export interface GuardianListing extends BaseEntity {
  userId: string; title: string; description: string; photoUri?: string;
  acceptedSpecies: Species[]; amenities: Amenities; pricePerNight: number;
  latitude: number; longitude: number;
  city: string; availability: DateRange[];
}
```

`src/repo/listings.ts` — extend `ListingInput` identically:

```ts
export interface ListingInput {
  title: string; description: string; photoUri?: string;
  acceptedSpecies: Species[]; amenities: Amenities; pricePerNight: number;
  latitude: number; longitude: number;
  city: string; availability: DateRange[];
}
```

`src/store/db.ts` — bump version, add exported migrate (schemaVersion in initial state becomes 2):

```ts
export const initialDBState: DBState = {
  schemaVersion: 2, seeded: false, currentUserId: null,
  users: [], pets: [], listings: [], bookings: [],
  messages: [], reviews: [], strays: [], adoptions: [],
};

export function migrateDB(persisted: unknown, version: number): DBState {
  if (version < 2) return initialDBState; // pre-coordinates data: clean reseed
  return persisted as DBState;
}

export const useDB = create<DBState>()(
  persist(() => initialDBState, {
    name: 'rafiq-db',
    version: 2,
    migrate: migrateDB,
    storage: createJSONStorage(() => AsyncStorage),
  })
);
```

- [ ] **Step 4: Seed coordinates.** In `src/seed/seed.ts`, add to each `upsertMyListing` input:

- Karim (Hydra, Alger): `latitude: 36.7439, longitude: 3.0290,`
- Sara (Oran): `latitude: 35.6971, longitude: -0.6308,`
- Nadia (Bab Ezzouar, Alger): `latitude: 36.7221, longitude: 3.1875,`
- Mehdi (Constantine): `latitude: 36.3650, longitude: 6.6147,`

Place each right after `pricePerNight: ...,`.

- [ ] **Step 5: Fix test callers.** Grep `upsertMyListing` under `src/repo/__tests__/`. In every call's input object add:

```ts
latitude: 36.7538, longitude: 3.0588,
```

(Known caller: `bookings.test.ts` setup; there may be others — fix all until tsc is clean.)

- [ ] **Step 6: Listing form captures device location on save.** In `app/(tabs)/profil/listing.tsx`:

Add imports:

```tsx
import * as Location from 'expo-location';
import { ALGIERS_CENTER } from '../../../src/repo/geo';
```

Replace the `save` function with an async version that grabs the guardian's current position (silent Algiers fallback):

```tsx
  const save = async () => {
    if (!user) return;
    let coords = ALGIERS_CENTER;
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({});
        coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      }
    } catch { /* keep fallback */ }
    upsertMyListing(user.id, {
      title: title.trim(), description: description.trim(), photoUri,
      acceptedSpecies: species, amenities, pricePerNight: Number(price),
      latitude: coords.latitude, longitude: coords.longitude,
      city: city.trim(), availability,
    });
    router.back();
  };
```

- [ ] **Step 7: Verify**

Run: `npx jest src/repo/__tests__/migration.test.ts` → PASS.
Run: `npm test` → all PASS. Run: `npx tsc --noEmit` → exit 0.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: listing coordinates, seeded geodata, persist v2 migration"
```

---

### Task 7: RafiqMap — MapLibre-in-WebView component

**Files:**
- Create: `src/components/mapHtml.ts`
- Create: `src/components/RafiqMap.tsx`
- Test: `src/components/__tests__/mapHtml.test.ts`

**Interfaces:**
- Consumes: nothing from the app (the HTML is self-contained; palette hexes are duplicated here by sanctioned exception).
- Produces:

```ts
export interface MapPin {
  id: string; latitude: number; longitude: number;
  photoUri?: string; fallbackChar: string; color: string; priceLabel: string;
}
export interface RafiqMapProps {
  center: { latitude: number; longitude: number };
  zoom?: number; // default 12
  userLocation?: { latitude: number; longitude: number } | null;
  pins: MapPin[];
  onPinPress?: (id: string) => void;
}
export function RafiqMap(props: RafiqMapProps): JSX.Element
```

Task 8 consumes exactly this.

**Bridge protocol (both directions, JSON strings):**
- WebView → RN via `window.ReactNativeWebView.postMessage`: `{"type":"ready"}` once the map loads; `{"type":"pinPress","id":"<pinId>"}` on marker tap.
- RN → WebView via `webviewRef.current.injectJavaScript`: calls to `window.__rafiq.setPins(<json array>)` and `window.__rafiq.setUser(lat, lng)`; each injected script ends with `true;`.

- [ ] **Step 1: Write the failing smoke test** — `src/components/__tests__/mapHtml.test.ts`:

```ts
import { buildMapHtml } from '../mapHtml';

test('map html embeds maplibre, the bridge API, and the custom style', () => {
  const html = buildMapHtml({ latitude: 36.75, longitude: 3.05 }, 12);
  expect(html).toContain('maplibre-gl');
  expect(html).toContain('window.__rafiq');
  expect(html).toContain('setPins');
  expect(html).toContain('setUser');
  expect(html).toContain('pinPress');
  expect(html).toContain('#FAF6F0'); // milk background in style JSON
  expect(html).toContain('[3.05,36.75]'); // center as [lng,lat]
});
```

Run: `npx jest src/components/__tests__/mapHtml.test.ts` → FAIL (module not found).

- [ ] **Step 2: Create `src/components/mapHtml.ts`** — the entire file:

```ts
// Self-contained MapLibre page for the RafiqMap WebView.
// Palette hexes are intentionally duplicated from src/theme.ts — the WebView
// cannot import the theme; keep them in sync with "Mediterranean morning".

const MAP_STYLE = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
  },
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': '#FAF6F0' } },
    {
      id: 'park', type: 'fill', source: 'openmaptiles', 'source-layer': 'park',
      paint: { 'fill-color': '#E8EFE4' },
    },
    {
      id: 'water', type: 'fill', source: 'openmaptiles', 'source-layer': 'water',
      paint: { 'fill-color': '#C9DCD2' },
    },
    {
      id: 'building', type: 'fill', source: 'openmaptiles', 'source-layer': 'building',
      minzoom: 13, paint: { 'fill-color': '#F3ECE2', 'fill-opacity': 0.6 },
    },
    {
      id: 'road-minor', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation',
      filter: ['all', ['!in', 'class', 'motorway', 'trunk', 'primary', 'rail', 'transit']],
      paint: { 'line-color': '#F0E8DB', 'line-width': { base: 1.4, stops: [[12, 0.8], [16, 4]] } },
    },
    {
      id: 'road-major', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation',
      filter: ['in', 'class', 'motorway', 'trunk', 'primary'],
      paint: { 'line-color': '#E9DECC', 'line-width': { base: 1.4, stops: [[8, 1], [16, 8]] } },
    },
    {
      id: 'boundary', type: 'line', source: 'openmaptiles', 'source-layer': 'boundary',
      filter: ['==', 'admin_level', 2],
      paint: { 'line-color': '#D8CCBC', 'line-dasharray': [3, 2], 'line-width': 1 },
    },
    {
      id: 'road-label', type: 'symbol', source: 'openmaptiles', 'source-layer': 'transportation_name',
      layout: { 'symbol-placement': 'line', 'text-field': '{name}', 'text-font': ['Noto Sans Regular'], 'text-size': 11 },
      paint: { 'text-color': '#9C8F83', 'text-halo-color': '#FAF6F0', 'text-halo-width': 1.5 },
    },
    {
      id: 'place-label', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place',
      filter: ['in', 'class', 'city', 'town', 'suburb', 'neighbourhood'],
      layout: { 'text-field': '{name}', 'text-font': ['Noto Sans Regular'], 'text-size': { stops: [[6, 12], [12, 15]] } },
      paint: { 'text-color': '#6B5D52', 'text-halo-color': '#FAF6F0', 'text-halo-width': 1.5 },
    },
  ],
};

export function buildMapHtml(center: { latitude: number; longitude: number }, zoom: number): string {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet" />
<script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<style>
  html, body, #map { margin: 0; padding: 0; height: 100%; background: #FAF6F0; }
  .maplibregl-ctrl-attrib { font-size: 9px; opacity: 0.55; background: rgba(250,246,240,0.7) !important; }
  .rafiq-pin { display: flex; flex-direction: column; align-items: center; cursor: pointer;
    animation: pop-in 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
  .rafiq-pin .face { width: 46px; height: 46px; border-radius: 50%; border: 2.5px solid #FFFFFF;
    box-shadow: 0 3px 10px rgba(243,193,182,0.65); overflow: hidden; display: flex;
    align-items: center; justify-content: center; font: 700 20px/1 sans-serif; color: #FFFFFF; }
  .rafiq-pin .face img { width: 100%; height: 100%; object-fit: cover; }
  .rafiq-pin .price { margin-top: 3px; background: #FFFFFF; color: #3E332C; border: 1px solid #EBE2D6;
    border-radius: 999px; padding: 2px 8px; font: 600 11px/1.3 sans-serif; white-space: nowrap;
    box-shadow: 0 2px 6px rgba(243,193,182,0.5); }
  .rafiq-user { position: relative; width: 54px; height: 54px; display: flex; align-items: center; justify-content: center; }
  .rafiq-user .halo { position: absolute; inset: 0; border-radius: 50%; background: #F3C1B6;
    animation: pulse 2s ease-in-out infinite; }
  .rafiq-user svg { position: relative; z-index: 1; }
  @keyframes pulse { 0%, 100% { transform: scale(0.55); opacity: 0.55; } 50% { transform: scale(1); opacity: 0.18; } }
  @keyframes pop-in { from { transform: translateY(-14px) scale(0.3); opacity: 0; } to { transform: none; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .rafiq-pin, .rafiq-user .halo { animation: none; } }
</style></head><body><div id="map"></div>
<script>
  var PAW_SVG = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#F0A47E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<ellipse cx="6" cy="9" rx="1.9" ry="2.6"/><ellipse cx="18" cy="9" rx="1.9" ry="2.6"/>' +
    '<ellipse cx="9.5" cy="5.5" rx="1.9" ry="2.6"/><ellipse cx="14.5" cy="5.5" rx="1.9" ry="2.6"/>' +
    '<path d="M12 11c-3 0-5.5 2.6-5.5 5.2 0 1.9 1.5 3.3 3.3 3.3 0.9 0 1.5-0.3 2.2-0.3s1.3 0.3 2.2 0.3c1.8 0 3.3-1.4 3.3-3.3C17.5 13.6 15 11 12 11z"/></svg>';

  var map = new maplibregl.Map({
    container: 'map',
    style: ${JSON.stringify(MAP_STYLE)},
    center: [${center.longitude},${center.latitude}],
    zoom: ${zoom},
    attributionControl: { compact: true, customAttribution: '© OpenFreeMap © OpenMapTiles © OpenStreetMap' }
  });

  var markers = {};
  var userMarker = null;

  function post(msg) { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(msg)); }

  window.__rafiq = {
    setPins: function (pins) {
      Object.values(markers).forEach(function (m) { m.remove(); });
      markers = {};
      pins.forEach(function (p, i) {
        var el = document.createElement('div');
        el.className = 'rafiq-pin';
        el.style.animationDelay = (i * 70) + 'ms';
        var face = document.createElement('div');
        face.className = 'face';
        face.style.background = p.color;
        if (p.photoUri) {
          var img = document.createElement('img');
          img.src = p.photoUri;
          img.onerror = function () { img.remove(); face.textContent = p.fallbackChar; };
          face.appendChild(img);
        } else {
          face.textContent = p.fallbackChar;
        }
        var price = document.createElement('div');
        price.className = 'price';
        price.textContent = p.priceLabel;
        el.appendChild(face); el.appendChild(price);
        el.addEventListener('click', function (e) { e.stopPropagation(); post({ type: 'pinPress', id: p.id }); });
        markers[p.id] = new maplibregl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat([p.longitude, p.latitude]).addTo(map);
      });
    },
    setUser: function (lat, lng) {
      if (userMarker) { userMarker.setLngLat([lng, lat]); return; }
      var el = document.createElement('div');
      el.className = 'rafiq-user';
      el.innerHTML = '<div class="halo"></div>' + PAW_SVG;
      userMarker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([lng, lat]).addTo(map);
    },
    flyTo: function (lat, lng) { map.flyTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 13) }); }
  };

  map.on('load', function () { post({ type: 'ready' }); });
</script></body></html>`;
}
```

- [ ] **Step 3: Run the smoke test**

Run: `npx jest src/components/__tests__/mapHtml.test.ts` → PASS.

- [ ] **Step 4: Create `src/components/RafiqMap.tsx`:**

```tsx
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { buildMapHtml } from './mapHtml';
import { colors } from '../theme';

export interface MapPin {
  id: string; latitude: number; longitude: number;
  photoUri?: string; fallbackChar: string; color: string; priceLabel: string;
}

export interface RafiqMapProps {
  center: { latitude: number; longitude: number };
  zoom?: number;
  userLocation?: { latitude: number; longitude: number } | null;
  pins: MapPin[];
  onPinPress?: (id: string) => void;
}

export function RafiqMap({ center, zoom = 12, userLocation, pins, onPinPress }: RafiqMapProps) {
  const ref = useRef<WebView>(null);
  const [ready, setReady] = useState(false);
  // html is fixed for the component's lifetime; center changes are not re-applied (screens remount per route)
  const [html] = useState(() => buildMapHtml(center, zoom));

  useEffect(() => {
    if (!ready) return;
    const valid = pins.filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
    ref.current?.injectJavaScript(`window.__rafiq.setPins(${JSON.stringify(valid)}); true;`);
  }, [ready, pins]);

  useEffect(() => {
    if (!ready || !userLocation) return;
    ref.current?.injectJavaScript(
      `window.__rafiq.setUser(${userLocation.latitude}, ${userLocation.longitude}); true;`
    );
  }, [ready, userLocation]);

  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(e.nativeEvent.data);
      if (msg.type === 'ready') setReady(true);
      else if (msg.type === 'pinPress') onPinPress?.(msg.id);
    } catch { /* ignore malformed messages */ }
  };

  return (
    <WebView
      ref={ref}
      source={{ html }}
      onMessage={onMessage}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      allowFileAccess
      style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]}
    />
  );
}
```

- [ ] **Step 5: Verify**

Run: `npm test` → all PASS. Run: `npx tsc --noEmit` → exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/components/mapHtml.ts src/components/RafiqMap.tsx src/components/__tests__/mapHtml.test.ts
git commit -m "feat: RafiqMap — MapLibre-in-WebView with pastel style and cute markers"
```

---

### Task 8: Explorer map retrofit

**Files:**
- Create: `src/hooks/useUserLocation.ts`
- Modify: `app/(tabs)/explorer/index.tsx` (full replacement)

**Interfaces:**
- Consumes: `RafiqMap`/`MapPin` (Task 7), `distanceKm`/`formatKm`/`ALGIERS_CENTER` (Task 5), `SpringPressable` (Task 3), i18n keys (Task 4), listing coordinates (Task 6).
- Produces: `useUserLocation(): { coords: LatLng | null; granted: boolean }` — Spec B (vets) will reuse this hook.

- [ ] **Step 1: Create `src/hooks/useUserLocation.ts`:**

```ts
import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import type { LatLng } from '../repo/geo';

export function useUserLocation(): { coords: LatLng | null; granted: boolean } {
  const [state, setState] = useState<{ coords: LatLng | null; granted: boolean }>({ coords: null, granted: false });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted' || cancelled) return;
        const pos = await Location.getCurrentPositionAsync({});
        if (!cancelled) {
          setState({ coords: { latitude: pos.coords.latitude, longitude: pos.coords.longitude }, granted: true });
        }
      } catch { /* stay ungranted; screens fall back to ALGIERS_CENTER */ }
    })();
    return () => { cancelled = true; };
  }, []);

  return state;
}
```

- [ ] **Step 2: Replace `app/(tabs)/explorer/index.tsx` entirely:**

```tsx
import { useState } from 'react';
import { View, Text, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Card, TextField, Chip, Button } from '../../../src/components/ui';
import { RafiqMap, type MapPin } from '../../../src/components/RafiqMap';
import { SpringPressable } from '../../../src/components/SpringPressable';
import { colors, spacing, radius } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useDB } from '../../../src/store/db';
import { filterListings } from '../../../src/repo/listings';
import { isRange } from '../../../src/repo/dates';
import { distanceKm, formatKm, ALGIERS_CENTER } from '../../../src/repo/geo';
import { useUserLocation } from '../../../src/hooks/useUserLocation';
import { ALL_SPECIES, type Species } from '../../../src/types';

export default function Explorer() {
  const router = useRouter();
  const [species, setSpecies] = useState<Species | undefined>();
  const [showDates, setShowDates] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // subscribe to the arrays themselves: every mutation replaces them (zustand v5)
  useDB((s) => s.listings);
  useDB((s) => s.bookings);
  const users = useDB((s) => s.users);
  const { coords, granted } = useUserLocation();

  const datesOk = isRange(from, to);
  const results = filterListings({
    species,
    start: datesOk ? from : undefined, end: datesOk ? to : undefined,
  });

  const pins: MapPin[] = results.map((l) => {
    const guardian = users.find((u) => u.id === l.userId);
    return {
      id: l.id, latitude: l.latitude, longitude: l.longitude,
      photoUri: l.photoUri,
      fallbackChar: (guardian?.name ?? '?').slice(0, 1).toUpperCase(),
      color: guardian?.avatarColor ?? colors.accent,
      priceLabel: `${l.pricePerNight} DA`,
    };
  });

  const selected = results.find((l) => l.id === selectedId);
  const selectedGuardian = selected ? users.find((u) => u.id === selected.userId) : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <RafiqMap
        center={coords ?? ALGIERS_CENTER}
        userLocation={coords}
        pins={pins}
        onPinPress={(id) => setSelectedId(id)}
      />

      {/* floating filters */}
      <SafeAreaView edges={['top']} style={{ position: 'absolute', top: 0, left: 0, right: 0 }} pointerEvents="box-none">
        <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.sm }} pointerEvents="box-none">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            <Chip label={t('explorer.all')} selected={!species} onPress={() => setSpecies(undefined)} />
            {ALL_SPECIES.map((sp) => (
              <Chip key={sp} label={t(`species.${sp}`)} selected={species === sp}
                onPress={() => setSpecies(species === sp ? undefined : sp)} />
            ))}
            <Chip label={t('explorer.dates')} selected={datesOk || showDates} onPress={() => setShowDates((v) => !v)} />
          </View>
          {showDates && (
            <Card style={{ marginTop: spacing.xs }}>
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <TextField value={from} onChangeText={setFrom} placeholder={t('explorer.from')} style={{ flex: 1 }} />
                <TextField value={to} onChangeText={setTo} placeholder={t('explorer.to')} style={{ flex: 1 }} />
              </View>
            </Card>
          )}
        </View>
      </SafeAreaView>

      {/* preview card */}
      {selected && (
        <Animated.View
          entering={SlideInDown.springify().damping(18)}
          exiting={SlideOutDown}
          style={{ position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.lg }}
        >
          <Card style={{ borderRadius: radius.xl }}>
            <SpringPressable onPress={() => setSelectedId(null)}
              style={{ position: 'absolute', top: spacing.sm, right: spacing.sm, zIndex: 1, padding: spacing.xs }}>
              <Ionicons name="close-outline" size={20} color={colors.textDim} />
            </SpringPressable>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              {selected.photoUri ? (
                <Image source={{ uri: selected.photoUri }} style={{ width: 72, height: 72, borderRadius: radius.md }} />
              ) : (
                <View style={{ width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.surfaceHigh,
                  alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="paw-outline" size={28} color={colors.textDim} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }} numberOfLines={1}>{selected.title}</Text>
                <Text style={{ color: colors.textDim, fontSize: 13, marginVertical: 2 }} numberOfLines={1}>
                  {selectedGuardian?.name} · {selected.city}
                  {granted && coords ? ` · ${formatKm(distanceKm(coords, selected))}` : ''}
                </Text>
                <Text style={{ color: colors.accent, fontWeight: '700' }}>
                  {selected.pricePerNight} {t('common.perNight')}
                </Text>
              </View>
            </View>
            <View style={{ marginTop: spacing.md }}>
              <Button title={t('explorer.details')} onPress={() => router.push(`/explorer/${selected.id}`)} />
            </View>
          </Card>
        </Animated.View>
      )}
    </View>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npm test` → all PASS. Run: `npx tsc --noEmit` → exit 0 (regenerate typed routes per Global Constraints if route types complain).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: Explorer is a free-roam map — pins, paw, preview card"
```

---

### Task 9: Emulator verification drive

No new product code. Prove the feature on a real Android emulator via Expo Go.

**Files:** none (screenshots go to the session scratchpad).

- [ ] **Step 1: Set up Android env (current shell only):**

```bash
export ANDROID_HOME="$LOCALAPPDATA/Android/Sdk"
export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator"
emulator -list-avds
```

Expected: at least one AVD name. If none: create one via `avdmanager` or ask the user which to use.

- [ ] **Step 2: Boot emulator (background) and set a mock location in Algiers:**

```bash
emulator -avd <AVD_NAME> -no-snapshot -no-boot-anim &
adb wait-for-device
adb emu geo fix 3.0588 36.7538
```

- [ ] **Step 3: Start Metro and install/launch Expo Go:**

```bash
CI=1 npx expo start --android --port 8098
```

(`--android` auto-installs Expo Go on the running emulator and opens the project. First run may take a few minutes.)

- [ ] **Step 4: Drive + screenshot checklist.** Capture each with `adb exec-out screencap -p > <scratchpad>/mapcheck-N.png` and **look at every screenshot**:

1. App opens → root redirect lands on Explorer → the pastel map renders (milk ground, sea-glass water along the Algiers coast) — not a blank/white WebView.
2. Location permission dialog appears → tap "While using the app" (`adb shell input tap` on the button coordinates from the screenshot).
3. Paw-in-halo user marker visible near Algiers center; 3 Algiers-area pins (Hydra, Bab Ezzouar) with initial-circles + price pills (seed listings have no photos — fallback chars expected).
4. Pan west/zoom out (`adb shell input swipe 800 1200 200 1200 300`) → Oran pin exists.
5. Tap a pin → preview card springs up with name, city, distance ("… km" shown since location granted), price.
6. Tap "Voir les détails" → existing listing detail screen opens (dates, booking form) — now in pastel theme.
7. Tab bar: switch tabs → icons bounce; check Adoption/Profil screens render the light theme with no leftover dark patches.

- [ ] **Step 5: Console check for WebView errors**

Watch Metro output for red errors; on any WebView blank-screen, re-check the CDN is reachable from the emulator (`adb shell ping -c 1 unpkg.com`).

- [ ] **Step 6: Fix anything found, re-verify, then final commit if fixes were made**

```bash
git add -A
git commit -m "fix: emulator verification fixes for map foundation"
```

(Skip the commit if the tree is clean.)

---

## Self-Review Notes

- **Spec coverage:** mobile-only pivot (T1 ↔ spec §2), theme pivot + token table (T2 ↔ §6), springy pressables/paw/empty states/pill buttons (T3 ↔ §6), microcopy (T4 ↔ §6), haversine + French format (T5 ↔ §7), coordinates + seed geodata + v2 migration (T6 ↔ §4), MapLibre WebView + custom style + markers + bridge + attribution (T7 ↔ §3, §5), Explorer retrofit: floating filters, date pill, preview card, silent location fallback, city filter dropped (T8 ↔ §5, §9), Expo Go emulator verification (T9 ↔ §8). Offline tile failure (§9) is handled by construction: pins are DOM, background is milk.
- **Type consistency:** `MapPin`/`RafiqMapProps` identical in T7 definition and T8 usage; `LatLng` from T5 used by T6/T8; `migrateDB(persisted, version)` matches its test; `ListingInput` and `GuardianListing` extended identically.
- **Known judgment calls encoded here, not in the spec:** guardian listing coordinates are captured from the device at save time with a silent Algiers fallback (the form has no map picker — YAGNI for now); `RafiqMap` treats `center` as initial-only (screens remount per route, and the user can always pan).
