import { useDB } from '../store/db';
import { newId, nowISO } from './ids';
import type { Pet, Species } from '../types';

export function createPet(input: {
  ownerId: string; name: string; species: Species; breed?: string;
  ageYears?: number; photoUri?: string; notes?: string;
}): Pet {
  const pet: Pet = { id: newId(), createdAt: nowISO(), ...input };
  useDB.setState((s) => ({ pets: [...s.pets, pet] }));
  return pet;
}

export function updatePet(id: string, patch: Partial<Omit<Pet, 'id' | 'createdAt' | 'ownerId'>>): Pet {
  const pet = useDB.getState().pets.find((p) => p.id === id);
  if (!pet) throw new Error('pet_not_found');
  const next = { ...pet, ...patch };
  useDB.setState((s) => ({ pets: s.pets.map((p) => (p.id === id ? next : p)) }));
  return next;
}

export function deletePet(id: string): void {
  useDB.setState((s) => ({ pets: s.pets.filter((p) => p.id !== id) }));
}

export function listPetsByOwner(ownerId: string): Pet[] {
  return useDB.getState().pets.filter((p) => p.ownerId === ownerId);
}
