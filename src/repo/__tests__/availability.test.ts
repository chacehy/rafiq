import { coversRange, hasAcceptedOverlap } from '../availability';
import type { Booking } from '../../types';

const avail = [{ start: '2026-07-01', end: '2026-07-31' }, { start: '2026-09-01', end: '2026-09-15' }];

test('coversRange true when fully inside one range', () => {
  expect(coversRange(avail, '2026-07-05', '2026-07-10')).toBe(true);
});
test('coversRange false when straddling or outside', () => {
  expect(coversRange(avail, '2026-07-28', '2026-08-02')).toBe(false);
  expect(coversRange(avail, '2026-08-01', '2026-08-05')).toBe(false);
});

const booking = (status: Booking['status'], startDate: string, endDate: string): Booking => ({
  id: 'b', createdAt: '', ownerId: 'o', listingId: 'L', petIds: ['p'], startDate, endDate, status,
});

test('hasAcceptedOverlap only counts accepted bookings on the same listing', () => {
  expect(hasAcceptedOverlap([booking('accepted', '2026-07-05', '2026-07-10')], 'L', '2026-07-08', '2026-07-12')).toBe(true);
  expect(hasAcceptedOverlap([booking('requested', '2026-07-05', '2026-07-10')], 'L', '2026-07-08', '2026-07-12')).toBe(false);
  expect(hasAcceptedOverlap([booking('accepted', '2026-07-05', '2026-07-10')], 'OTHER', '2026-07-08', '2026-07-12')).toBe(false);
  expect(hasAcceptedOverlap([booking('accepted', '2026-07-05', '2026-07-10')], 'L', '2026-07-11', '2026-07-12')).toBe(false);
});
