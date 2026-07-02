import { resetDB, useDB } from '../../store/db';
import { seedIfNeeded, resetAndReseed } from '../../seed/seed';

beforeEach(() => resetDB());

test('seeds once, idempotent on second call', () => {
  seedIfNeeded();
  const after = useDB.getState();
  expect(after.seeded).toBe(true);
  expect(after.users.length).toBeGreaterThanOrEqual(5);
  expect(after.listings.length).toBeGreaterThanOrEqual(4);
  expect(after.adoptions.length).toBeGreaterThanOrEqual(4);
  expect(after.strays.length).toBeGreaterThanOrEqual(3);
  expect(after.bookings.length).toBeGreaterThanOrEqual(1);
  expect(after.messages.length).toBeGreaterThanOrEqual(2);
  const counts = { u: after.users.length, l: after.listings.length };
  seedIfNeeded();
  expect(useDB.getState().users.length).toBe(counts.u);
  expect(useDB.getState().listings.length).toBe(counts.l);
});

test('seeded booking chat is between the seeded owner and guardian', () => {
  seedIfNeeded();
  const s = useDB.getState();
  const messagedBookingId = s.messages[0]?.bookingId;
  const senders = new Set(s.messages.filter((m) => m.bookingId === messagedBookingId).map((m) => m.senderId));
  expect(senders.size).toBeGreaterThanOrEqual(2);
});

test('resetAndReseed rebuilds and keeps no current user', () => {
  seedIfNeeded();
  resetAndReseed();
  expect(useDB.getState().seeded).toBe(true);
  expect(useDB.getState().currentUserId).toBeNull();
});
