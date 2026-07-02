import { resetDB, useDB } from '../../store/db';
import { addReview, listReviewsForListing } from '../reviews';
import type { Booking } from '../../types';

const mkBooking = (status: Booking['status']): Booking => ({
  id: 'B1', createdAt: '', ownerId: 'o', listingId: 'L1', petIds: [],
  startDate: '2026-07-01', endDate: '2026-07-05', status,
});

beforeEach(() => resetDB());

test('adds review for completed booking, derives listingId', () => {
  useDB.setState({ bookings: [mkBooking('completed')] });
  const r = addReview({ bookingId: 'B1', authorId: 'o', rating: 5, text: 'Parfait' });
  expect(r.listingId).toBe('L1');
  expect(listReviewsForListing('L1')).toHaveLength(1);
});

test('rejects non-completed, duplicate, and bad ratings', () => {
  useDB.setState({ bookings: [mkBooking('accepted')] });
  expect(() => addReview({ bookingId: 'B1', authorId: 'o', rating: 5, text: 'x' })).toThrow('booking_not_completed');
  useDB.setState({ bookings: [mkBooking('completed')] });
  expect(() => addReview({ bookingId: 'B1', authorId: 'o', rating: 6, text: 'x' })).toThrow('invalid_rating');
  addReview({ bookingId: 'B1', authorId: 'o', rating: 4, text: 'bien' });
  expect(() => addReview({ bookingId: 'B1', authorId: 'o', rating: 3, text: 'again' })).toThrow('already_reviewed');
});
