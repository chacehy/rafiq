import { resetDB } from '../../store/db';
import { createAdoption, setAdoptionStatus, listAdoptions } from '../adoptions';

beforeEach(() => resetDB());

test('create + list newest first + mark adopted', () => {
  createAdoption({ posterId: 'u', petName: 'Luna', species: 'chat', story: 'Douce et propre', city: 'Alger' });
  const b = createAdoption({ posterId: 'u', petName: 'Rex', species: 'chien', story: 'Fidèle', city: 'Oran' });
  expect(listAdoptions()[0].id).toBe(b.id);
  expect(setAdoptionStatus(b.id, 'adopted').status).toBe('adopted');
});

test('validation', () => {
  expect(() => createAdoption({ posterId: 'u', petName: ' ', species: 'chat', story: 'x', city: 'Alger' })).toThrow('missing_name');
  expect(() => createAdoption({ posterId: 'u', petName: 'x', species: 'chat', story: '', city: 'Alger' })).toThrow('missing_story');
});
