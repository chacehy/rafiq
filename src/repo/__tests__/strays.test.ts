import { resetDB } from '../../store/db';
import { reportStray, setStrayStatus, listStrays } from '../strays';
import type { StrayCondition } from '../../types';

beforeEach(() => resetDB());

test('reportStray creates open report; listStrays newest first', () => {
  reportStray({ reporterId: 'u', locationText: 'Bab El Oued', condition: 'injured' });
  const second = reportStray({ reporterId: 'u', locationText: 'Hydra', condition: 'hungry' });
  const all = listStrays();
  expect(all).toHaveLength(2);
  expect(all[0].id).toBe(second.id);
  expect(all[0].status).toBe('open');
});

test('validation + status change', () => {
  expect(() => reportStray({ reporterId: 'u', locationText: ' ', condition: 'sick' })).toThrow('missing_location');
  expect(() => reportStray({ reporterId: 'u', locationText: 'x', condition: '' as StrayCondition })).toThrow('missing_condition');
  const r = reportStray({ reporterId: 'u', locationText: 'Alger', condition: 'injured' });
  expect(setStrayStatus(r.id, 'taken_care_of').status).toBe('taken_care_of');
});
