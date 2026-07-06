import { useDB } from '../store/db';
import { newId, nowISO } from './ids';
import { isListingAvailable } from './availability';
import type { Amenities, DateRange, GuardianListing, Species } from '../types';

export interface ListingInput {
  title: string; description: string; photoUri?: string;
  acceptedSpecies: Species[]; amenities: Amenities; pricePerNight: number;
  latitude: number; longitude: number;
  city: string; availability: DateRange[];
}

export function upsertMyListing(userId: string, input: ListingInput): GuardianListing {
  const existing = useDB.getState().listings.find((l) => l.userId === userId);
  if (existing) {
    const next = { ...existing, ...input };
    useDB.setState((s) => ({ listings: s.listings.map((l) => (l.id === existing.id ? next : l)) }));
    return next;
  }
  const listing: GuardianListing = { id: newId(), createdAt: nowISO(), userId, ...input };
  useDB.setState((s) => ({ listings: [...s.listings, listing] }));
  return listing;
}

export function getListingByUser(userId: string): GuardianListing | undefined {
  return useDB.getState().listings.find((l) => l.userId === userId);
}

export interface ListingFilters { species?: Species; city?: string; start?: string; end?: string; }

export function filterListings(f: ListingFilters): GuardianListing[] {
  const { listings, bookings } = useDB.getState();
  return listings.filter((l) => {
    if (f.species && !l.acceptedSpecies.includes(f.species)) return false;
    if (f.city && !l.city.toLowerCase().includes(f.city.toLowerCase())) return false;
    if (f.start && f.end && !isListingAvailable(l, bookings, f.start, f.end)) return false;
    return true;
  });
}
