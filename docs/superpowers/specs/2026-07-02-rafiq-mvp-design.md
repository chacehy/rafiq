# Rafiq MVP — Design Spec

**Date:** 2026-07-02
**Scope:** Phase 0 + Phase 1 of the Rafiq vision (see `Rafiq_Vision_and_Build_Plan.md`): the guardian marketplace and the rescue/adoption layer, as a working Expo app with all data persisted on-device. No server.

---

## 1. Goal

A working, usable mobile app where:

- An owner creates pet profiles, browses guardians, requests a booking, chats with the guardian, and leaves a review after the stay.
- A guardian creates and edits a listing (space, accepted animals, amenities, pricing, availability) and accepts/declines incoming requests.
- Anyone reports a stray (photo, location, condition) in one screen.
- Shelters and owners post adoption listings; everyone can browse them.
- All of it works end-to-end on a single phone via local account switching.

**Out of scope:** vet network, health hub, payments, push notifications, real auth, maps SDK (location is text + stored coordinates), photo check-ins during stays.

## 2. Stack

- **Expo** (latest SDK), **TypeScript**, managed workflow.
- **Expo Router** — file-based navigation.
- **Zustand** with AsyncStorage persistence for all app state.
- **Repository layer** between stores and screens: screens call typed repository functions (`bookingRepo.request(...)`), never touch storage directly. Swapping in a real backend later replaces repository internals only.
- **i18n:** all UI strings live in `src/i18n/fr.ts` and are accessed through a `t()` helper. French only for now; Arabic (RTL) and English slot in later without touching screens.

## 3. Visual direction

- **Dark-only, OLED black.** Pure `#000000` app background. Surfaces are dimmed near-blacks (e.g. `#0A0A0A`–`#121212`), never gray cards floating on gray. Muted, low-luminance accent palette; high-contrast text where it matters, dimmed elsewhere. No light mode.
- **Warm minimalism.** Flat fields — no gradients, no drop shadows (they don't read on true black); separation comes from 1px hairline borders. Cards are generously rounded (18–20px radius, never ~8px — sharp corners read cold). Pet photography carries the warmth; the chrome around it recedes.
- **Icons:** rounded-stroke outline style at one consistent weight (Ionicons `-outline` set), including star ratings. Never emoji or text glyphs as icons.
- If a map view is added in any later slice, it uses dark tiles/styling to match.
- Tone: warm and local, not imported. French microcopy written for Algeria, not translated boilerplate.

## 4. Navigation

Five bottom tabs:

| Tab | Purpose |
|---|---|
| **Explorer** | Browse/filter guardians (animal type, amenities, dates) → guardian detail → request booking |
| **Adoption** | Feed of adoption listings and reported strays; shelters and owners can post listings |
| **Signaler** | Report-a-stray: photo, location, condition. One screen, minimal friction |
| **Réservations** | Bookings both directions (owner: my requests; guardian: incoming to accept/decline), per-booking chat, post-stay review |
| **Profil** | My account, my pets, my guardian listing (if guardian), my posts (if shelter), account switcher |

## 5. Accounts & roles

- Multiple **local accounts**, no passwords. Created and switched from Profil.
- Roles: `owner` (propriétaire), `guardian` (gardien), `shelter` (refuge). An account has exactly one role; a person can create several accounts.
- Guardian accounts additionally manage a listing and see incoming booking requests. Shelter accounts post rescues and adoption listings under an organizational profile.
- Booking, messaging, and review flows are demonstrable on one phone by switching accounts.

## 6. Data model

All entities have `id`, `createdAt`. Species-agnostic from the start (Pillar 5 rule).

- **User** — name, role, avatar, city, bio.
- **Pet** — ownerId, name, species (free enum: chat, chien, oiseau, autre…), breed, age, photo, notes.
- **GuardianListing** — userId, title, description, photos, acceptedSpecies[], amenities (foodProvided, fencedYard, otherAnimals, hasKids, medsExperience…), pricePerNight (DZD), availability (date ranges), city.
- **Booking** — ownerId, guardianListingId, petIds[], startDate, endDate, status: `requested → accepted | declined → completed | cancelled`.
- **Message** — bookingId, senderId, text, sentAt.
- **Review** — bookingId, authorId, rating (1–5), text. Only after a completed stay.
- **StrayReport** — reporterId, photo, locationText, coords?, condition, description, status: `open | taken_care_of`.
- **AdoptionListing** — posterId (owner or shelter), pet details inline (name, species, age, photo, story), status: `available | adopted`.

## 7. Seed data

First launch seeds realistic demo content around Algiers: ~6 guardian listings, ~8 pets across a few owner accounts, ~4 stray reports, ~6 adoption listings (mix of shelter and individual), 1 shelter account, plus one booking mid-conversation. Seeding is idempotent and can be reset from Profil (dev-only action).

## 8. Error handling & edge cases

- Empty states designed for every list (no guardians match filters, no bookings yet, no messages).
- Booking date validation: end after start, no requests on dates the guardian marked unavailable, no overlapping accepted bookings for the same listing.
- Reviews gated on booking status `completed`; one review per booking per author.
- Images picked via expo-image-picker; storage keeps local URIs. Missing image → placeholder, never a crash.
- All persisted state versioned (a `schemaVersion` key) so later migrations are possible.

## 9. Testing

- Unit tests (Jest) for the repository layer: booking state machine, date-overlap validation, review gating, seed idempotency.
- Manual flow check per milestone on device/emulator before moving to the next milestone (the vision doc's "test before advancing" rule).

## 10. Build order

Follows the vision doc's milestone sequence, one slice at a time:

1. Project skeleton + tab navigation shell (empty screens, dark theme in place)
2. Local accounts + roles + account switcher
3. Pet profiles (owner)
4. Guardian listing create/edit
5. Discovery: browse + filter guardians
6. Booking flow: request → accept/decline → confirmed
7. Messaging per booking
8. Reviews & ratings after completed stay
9. Report-a-stray
10. Adoption listings
11. Shelter accounts + their posting flows
12. Seed data + polish (empty states, edge cases)
