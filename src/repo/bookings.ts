import { useDB } from '../store/db';
import { newId, nowISO } from './ids';
import { coversRange, hasAcceptedOverlap } from './availability';
import type { Booking, BookingStatus } from '../types';

const TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  requested: ['accepted', 'declined', 'cancelled'],
  accepted: ['completed', 'cancelled'],
  declined: [], completed: [], cancelled: [],
};

export function requestBooking(input: {
  ownerId: string; listingId: string; petIds: string[]; startDate: string; endDate: string;
}): Booking {
  const { listings, bookings } = useDB.getState();
  const listing = listings.find((l) => l.id === input.listingId);
  if (!listing) throw new Error('listing_not_found');
  if (listing.userId === input.ownerId) throw new Error('own_listing');
  if (input.petIds.length === 0) throw new Error('no_pets');
  if (!(input.startDate < input.endDate)) throw new Error('invalid_dates');
  if (!coversRange(listing.availability, input.startDate, input.endDate)) throw new Error('outside_availability');
  if (hasAcceptedOverlap(bookings, listing.id, input.startDate, input.endDate)) throw new Error('overlaps_existing');

  const booking: Booking = { id: newId(), createdAt: nowISO(), status: 'requested', ...input };
  useDB.setState((s) => ({ bookings: [...s.bookings, booking] }));
  return booking;
}

export function setBookingStatus(id: string, status: Exclude<BookingStatus, 'requested'>): Booking {
  const booking = useDB.getState().bookings.find((b) => b.id === id);
  if (!booking) throw new Error('booking_not_found');
  if (!TRANSITIONS[booking.status].includes(status)) throw new Error('invalid_transition');
  const next = { ...booking, status };
  useDB.setState((s) => ({ bookings: s.bookings.map((b) => (b.id === id ? next : b)) }));
  return next;
}

export function listBookingsForOwner(ownerId: string): Booking[] {
  return useDB.getState().bookings.filter((b) => b.ownerId === ownerId);
}

export function listBookingsForGuardian(guardianUserId: string): Booking[] {
  const { bookings, listings } = useDB.getState();
  const myListingIds = new Set(listings.filter((l) => l.userId === guardianUserId).map((l) => l.id));
  return bookings.filter((b) => myListingIds.has(b.listingId));
}
