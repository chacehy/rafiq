import { useDB } from '../store/db';
import { newId, nowISO } from './ids';
import type { AdoptionListing, AdoptionStatus, Species } from '../types';

export function createAdoption(input: {
  posterId: string; petName: string; species: Species; ageYears?: number;
  photoUri?: string; story: string; city: string;
}): AdoptionListing {
  if (!input.petName.trim()) throw new Error('missing_name');
  if (!input.story.trim()) throw new Error('missing_story');
  const listing: AdoptionListing = {
    id: newId(), createdAt: nowISO(), status: 'available',
    ...input, petName: input.petName.trim(), story: input.story.trim(),
  };
  useDB.setState((s) => ({ adoptions: [...s.adoptions, listing] }));
  return listing;
}

export function setAdoptionStatus(id: string, status: AdoptionStatus): AdoptionListing {
  const a = useDB.getState().adoptions.find((x) => x.id === id);
  if (!a) throw new Error('adoption_not_found');
  const next = { ...a, status };
  useDB.setState((s) => ({ adoptions: s.adoptions.map((x) => (x.id === id ? next : x)) }));
  return next;
}

export function listAdoptions(): AdoptionListing[] {
  return [...useDB.getState().adoptions].reverse();
}
