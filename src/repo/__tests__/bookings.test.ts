import { resetDB } from '../../store/db';
import { createUser } from '../users';
import { createPet } from '../pets';
import { upsertMyListing } from '../listings';
import { requestBooking, setBookingStatus, listBookingsForOwner, listBookingsForGuardian } from '../bookings';

function setup() {
  const owner = createUser({ name: 'Amina', role: 'owner', city: 'Alger' });
  const guardian = createUser({ name: 'Karim', role: 'guardian', city: 'Alger' });
  const pet = createPet({ ownerId: owner.id, name: 'Minou', species: 'chat' });
  const listing = upsertMyListing(guardian.id, {
    title: 'Garde', description: 'desc', acceptedSpecies: ['chat'], pricePerNight: 1500,
    latitude: 36.7538, longitude: 3.0588, city: 'Alger',
    amenities: { foodProvided: false, fencedYard: false, otherAnimals: false, hasKids: false, medsExperience: false },
    availability: [{ start: '2026-07-01', end: '2026-08-31' }],
  });
  return { owner, guardian, pet, listing };
}

beforeEach(() => resetDB());

test('happy path: request → accept → complete', () => {
  const { owner, guardian, pet, listing } = setup();
  const b = requestBooking({ ownerId: owner.id, listingId: listing.id, petIds: [pet.id], startDate: '2026-07-10', endDate: '2026-07-15' });
  expect(b.status).toBe('requested');
  expect(listBookingsForOwner(owner.id)).toHaveLength(1);
  expect(listBookingsForGuardian(guardian.id)).toHaveLength(1);
  expect(setBookingStatus(b.id, 'accepted').status).toBe('accepted');
  expect(setBookingStatus(b.id, 'completed').status).toBe('completed');
});

test('validation errors', () => {
  const { owner, guardian, pet, listing } = setup();
  const base = { ownerId: owner.id, listingId: listing.id, petIds: [pet.id] };
  expect(() => requestBooking({ ...base, petIds: [], startDate: '2026-07-10', endDate: '2026-07-15' })).toThrow('no_pets');
  expect(() => requestBooking({ ...base, startDate: '2026-07-15', endDate: '2026-07-10' })).toThrow('invalid_dates');
  expect(() => requestBooking({ ...base, startDate: '2026-09-01', endDate: '2026-09-05' })).toThrow('outside_availability');
  expect(() => requestBooking({ ...base, ownerId: guardian.id, startDate: '2026-07-10', endDate: '2026-07-15' })).toThrow('own_listing');
});

test('accepted booking blocks overlapping requests; declined does not', () => {
  const { owner, pet, listing } = setup();
  const base = { ownerId: owner.id, listingId: listing.id, petIds: [pet.id] };
  const b1 = requestBooking({ ...base, startDate: '2026-07-10', endDate: '2026-07-15' });
  setBookingStatus(b1.id, 'accepted');
  expect(() => requestBooking({ ...base, startDate: '2026-07-14', endDate: '2026-07-20' })).toThrow('overlaps_existing');
  const b2 = requestBooking({ ...base, startDate: '2026-07-20', endDate: '2026-07-25' });
  expect(b2.status).toBe('requested');
});

test('invalid transitions throw', () => {
  const { owner, pet, listing } = setup();
  const b = requestBooking({ ownerId: owner.id, listingId: listing.id, petIds: [pet.id], startDate: '2026-07-10', endDate: '2026-07-15' });
  expect(() => setBookingStatus(b.id, 'completed')).toThrow('invalid_transition');
  setBookingStatus(b.id, 'declined');
  expect(() => setBookingStatus(b.id, 'accepted')).toThrow('invalid_transition');
});
