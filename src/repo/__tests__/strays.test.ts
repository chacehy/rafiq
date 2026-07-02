import { resetDB } from '../../store/db';
import { reportStray, setStrayStatus, listStrays } from '../strays';

beforeEach(() => resetDB());

test('reportStray creates open report; listStrays newest first', () => {
  reportStray({ reporterId: 'u', locationText: 'Bab El Oued', condition: 'Blessé' });
  const second = reportStray({ reporterId: 'u', locationText: 'Hydra', condition: 'Affamé' });
  const all = listStrays();
  expect(all).toHaveLength(2);
  expect(all[0].id).toBe(second.id);
  expect(all[0].status).toBe('open');
});

test('validation + status change', () => {
  expect(() => reportStray({ reporterId: 'u', locationText: ' ', condition: 'x' })).toThrow('missing_location');
  expect(() => reportStray({ reporterId: 'u', locationText: 'x', condition: '' })).toThrow('missing_condition');
  const r = reportStray({ reporterId: 'u', locationText: 'Alger', condition: 'Blessé' });
  expect(setStrayStatus(r.id, 'taken_care_of').status).toBe('taken_care_of');
});
