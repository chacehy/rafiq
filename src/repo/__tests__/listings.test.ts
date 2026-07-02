import { resetDB, useDB } from '../../store/db';
import { createUser } from '../users';
import { upsertMyListing, getListingByUser } from '../listings';

const baseInput = {
  title: 'Garde à Hydra', description: 'Grand appartement calme',
  acceptedSpecies: ['chat' as const], pricePerNight: 1500, city: 'Alger',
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
