import { resetDB, useDB } from '../../store/db';
import { createUser, switchUser, getCurrentUser } from '../users';

beforeEach(() => resetDB());

test('createUser stores the user and makes the first user current', () => {
  const u = createUser({ name: 'Amina', role: 'owner', city: 'Alger' });
  expect(useDB.getState().users).toHaveLength(1);
  expect(getCurrentUser()?.id).toBe(u.id);
});

test('second user does not steal current; switchUser does', () => {
  const a = createUser({ name: 'Amina', role: 'owner', city: 'Alger' });
  const b = createUser({ name: 'Karim', role: 'guardian', city: 'Oran' });
  expect(getCurrentUser()?.id).toBe(a.id);
  switchUser(b.id);
  expect(getCurrentUser()?.id).toBe(b.id);
});

test('switchUser throws for unknown id', () => {
  expect(() => switchUser('nope')).toThrow('user_not_found');
});
