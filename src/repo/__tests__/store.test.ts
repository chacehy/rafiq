import { useDB, initialDBState, resetDB } from '../../store/db';

beforeEach(() => resetDB());

test('starts empty with schemaVersion 2', () => {
  const s = useDB.getState();
  expect(s.schemaVersion).toBe(2);
  expect(s.users).toEqual([]);
  expect(s.currentUserId).toBeNull();
});

test('resetDB restores initial state', () => {
  useDB.setState({ currentUserId: 'x' });
  resetDB();
  expect(useDB.getState()).toMatchObject(initialDBState);
});
