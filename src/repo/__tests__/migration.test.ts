import { migrateDB, initialDBState } from '../../store/db';

test('v1 persisted state (no listing coordinates) resets to initial state', () => {
  const v1 = { ...initialDBState, seeded: true, listings: [{ id: 'x' }] };
  expect(migrateDB(v1, 1)).toEqual(initialDBState);
});

test('v2 state passes through untouched', () => {
  const v2 = { ...initialDBState, seeded: true };
  expect(migrateDB(v2, 2)).toBe(v2);
});
