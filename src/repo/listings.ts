import { useDB } from '../store/db';
import { newId, nowISO } from './ids';
import type { Amenities, DateRange, GuardianListing, Species } from '../types';

export interface ListingInput {
  title: string; description: string; photoUri?: string;
  acceptedSpecies: Species[]; amenities: Amenities; pricePerNight: number;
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
