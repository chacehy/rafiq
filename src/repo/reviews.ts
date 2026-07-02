import { useDB } from '../store/db';
import { newId, nowISO } from './ids';
import type { Review } from '../types';

export function addReview(input: { bookingId: string; authorId: string; rating: number; text: string }): Review {
  const s = useDB.getState();
  const booking = s.bookings.find((b) => b.id === input.bookingId);
  if (!booking) throw new Error('booking_not_found');
  if (booking.status !== 'completed') throw new Error('booking_not_completed');
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) throw new Error('invalid_rating');
  if (s.reviews.some((r) => r.bookingId === input.bookingId && r.authorId === input.authorId)) throw new Error('already_reviewed');
  const review: Review = { id: newId(), createdAt: nowISO(), listingId: booking.listingId, ...input };
  useDB.setState((st) => ({ reviews: [...st.reviews, review] }));
  return review;
}

export function listReviewsForListing(listingId: string): Review[] {
  return useDB.getState().reviews.filter((r) => r.listingId === listingId);
}
