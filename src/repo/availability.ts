import type { Booking, DateRange, GuardianListing } from '../types';

export function coversRange(availability: DateRange[], start: string, end: string): boolean {
  return availability.some((r) => r.start <= start && end <= r.end);
}

export function hasAcceptedOverlap(bookings: Booking[], listingId: string, start: string, end: string): boolean {
  return bookings.some(
    (b) => b.listingId === listingId && b.status === 'accepted' && b.startDate <= end && start <= b.endDate,
  );
}

export function isListingAvailable(listing: GuardianListing, bookings: Booking[], start: string, end: string): boolean {
  return coversRange(listing.availability, start, end) && !hasAcceptedOverlap(bookings, listing.id, start, end);
}
