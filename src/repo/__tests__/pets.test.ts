import { resetDB } from '../../store/db';
import { createUser } from '../users';
import { createPet, updatePet, deletePet, listPetsByOwner } from '../pets';

beforeEach(() => resetDB());

test('create/list pets by owner', () => {
  const u = createUser({ name: 'Amina', role: 'owner', city: 'Alger' });
  createPet({ ownerId: u.id, name: 'Minou', species: 'chat' });
  createPet({ ownerId: u.id, name: 'Rex', species: 'chien' });
  expect(listPetsByOwner(u.id).map((p) => p.name)).toEqual(['Minou', 'Rex']);
  expect(listPetsByOwner('other')).toEqual([]);
});

test('updatePet patches fields, deletePet removes', () => {
  const u = createUser({ name: 'Amina', role: 'owner', city: 'Alger' });
  const p = createPet({ ownerId: u.id, name: 'Minou', species: 'chat' });
  expect(updatePet(p.id, { name: 'Mimi', ageYears: 3 }).name).toBe('Mimi');
  deletePet(p.id);
  expect(listPetsByOwner(u.id)).toEqual([]);
});

test('updatePet throws for unknown id', () => {
  expect(() => updatePet('nope', { name: 'x' })).toThrow('pet_not_found');
});
