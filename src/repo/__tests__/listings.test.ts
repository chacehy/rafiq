import { resetDB, useDB } from '../../store/db';
import { createUser } from '../users';
import { upsertMyListing, getListingByUser, filterListings } from '../listings';

const baseInput = {
  title: 'Garde à Hydra', description: 'Grand appartement calme',
  acceptedSpecies: ['chat' as const], pricePerNight: 1500,
  latitude: 36.7538, longitude: 3.0588, city: 'Alger',
  amenities: { foodProvided: true, fencedYard: false, otherAnimals: false, hasKids: false, medsExperience: true },
  availability: [{ start: '2026-07-01', end: '2026-08-31' }],
};

beforeEach(() => resetDB());

test('creates a listing then updates in place on second upsert', () => {
  const g = createUser({ name: 'Karim', role: 'guardian', city: 'Alger' });
  const first = upsertMyListing(g.id, baseInput);
  const second = upsertMyListing(g.id, { ...baseInput, pricePerNight: 2000 });
  expect(second.id).toBe(first.id);
  expect(useDB.getState().listings).toHaveLength(1);
  expect(getListingByUser(g.id)?.pricePerNight).toBe(2000);
});

test('filterListings by species, city, and date window', () => {
  const g1 = createUser({ name: 'Karim', role: 'guardian', city: 'Alger' });
  const g2 = createUser({ name: 'Sara', role: 'guardian', city: 'Oran' });
  upsertMyListing(g1.id, baseInput); // chat, Alger, 2026-07-01→08-31
  upsertMyListing(g2.id, { ...baseInput, city: 'Oran', acceptedSpecies: ['chien'] });

  expect(filterListings({ species: 'chien' }).map((l) => l.city)).toEqual(['Oran']);
  expect(filterListings({ city: 'alg' }).map((l) => l.city)).toEqual(['Alger']);
  expect(filterListings({ start: '2026-07-10', end: '2026-07-12' })).toHaveLength(2);
  expect(filterListings({ start: '2026-12-01', end: '2026-12-05' })).toHaveLength(0);
});
