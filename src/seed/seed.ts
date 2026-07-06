import { useDB, initialDBState } from '../store/db';
import { createUser } from '../repo/users';
import { createPet } from '../repo/pets';
import { upsertMyListing } from '../repo/listings';
import { requestBooking, setBookingStatus } from '../repo/bookings';
import { sendMessage } from '../repo/messages';
import { addReview } from '../repo/reviews';
import { reportStray } from '../repo/strays';
import { createAdoption } from '../repo/adoptions';
import type { Amenities } from '../types';

const AM = (over: Partial<Amenities> = {}): Amenities => ({
  foodProvided: false, fencedYard: false, otherAnimals: false, hasKids: false, medsExperience: false, ...over,
});

export function seedIfNeeded(): void {
  if (useDB.getState().seeded) return;

  // owners
  const amina = createUser({ name: 'Amina B.', role: 'owner', city: 'Alger', bio: 'Maman de deux chats.' });
  const yacine = createUser({ name: 'Yacine M.', role: 'owner', city: 'Alger' });
  // guardians
  const karim = createUser({ name: 'Karim H.', role: 'guardian', city: 'Alger', bio: 'Vétérinaire assistant, 5 ans d’expérience.' });
  const sara = createUser({ name: 'Sara T.', role: 'guardian', city: 'Oran' });
  const nadia = createUser({ name: 'Nadia K.', role: 'guardian', city: 'Alger' });
  const mehdi = createUser({ name: 'Mehdi L.', role: 'guardian', city: 'Constantine' });
  // shelter
  const refuge = createUser({ name: 'Refuge El Amel', role: 'shelter', city: 'Alger', bio: 'Refuge associatif depuis 2018.' });

  // pets
  const minou = createPet({ ownerId: amina.id, name: 'Minou', species: 'chat', ageYears: 3 });
  createPet({ ownerId: amina.id, name: 'Kiki', species: 'chat', ageYears: 1 });
  createPet({ ownerId: yacine.id, name: 'Rex', species: 'chien', breed: 'Berger', ageYears: 4 });
  createPet({ ownerId: yacine.id, name: 'Titi', species: 'oiseau', ageYears: 2 });

  // listings
  const lKarim = upsertMyListing(karim.id, {
    title: 'Garde attentive à Hydra', description: 'Appartement calme, expérience avec les traitements médicaux.',
    acceptedSpecies: ['chat', 'chien'], amenities: AM({ foodProvided: true, medsExperience: true }),
    pricePerNight: 1800, latitude: 36.7439, longitude: 3.0290,
    city: 'Alger', availability: [{ start: '2026-07-01', end: '2026-09-30' }],
  });
  upsertMyListing(sara.id, {
    title: 'Maison avec jardin à Oran', description: 'Grand jardin clôturé, idéal pour chiens actifs.',
    acceptedSpecies: ['chien'], amenities: AM({ fencedYard: true, otherAnimals: true }),
    pricePerNight: 1500, latitude: 35.6971, longitude: -0.6308,
    city: 'Oran', availability: [{ start: '2026-07-01', end: '2026-08-31' }],
  });
  upsertMyListing(nadia.id, {
    title: 'Pension féline à Bab Ezzouar', description: 'Espace dédié aux chats uniquement, calme et propre.',
    acceptedSpecies: ['chat'], amenities: AM({ foodProvided: true }),
    pricePerNight: 1200, latitude: 36.7221, longitude: 3.1875,
    city: 'Alger', availability: [{ start: '2026-07-15', end: '2026-12-31' }],
  });
  upsertMyListing(mehdi.id, {
    title: 'Garde familiale à Constantine', description: 'Famille avec enfants, beaucoup d’attention et de jeux.',
    acceptedSpecies: ['chat', 'chien', 'oiseau'], amenities: AM({ hasKids: true }),
    pricePerNight: 1000, latitude: 36.3650, longitude: 6.6147,
    city: 'Constantine', availability: [{ start: '2026-07-01', end: '2026-10-31' }],
  });

  // one completed booking with a review, one active conversation
  const done = requestBooking({ ownerId: amina.id, listingId: lKarim.id, petIds: [minou.id], startDate: '2026-07-03', endDate: '2026-07-06' });
  setBookingStatus(done.id, 'accepted');
  setBookingStatus(done.id, 'completed');
  addReview({ bookingId: done.id, authorId: amina.id, rating: 5, text: 'Karim a été formidable avec Minou. Photos tous les jours !' });

  const active = requestBooking({ ownerId: amina.id, listingId: lKarim.id, petIds: [minou.id], startDate: '2026-07-20', endDate: '2026-07-25' });
  sendMessage(active.id, amina.id, 'Bonjour Karim, Minou suit un petit traitement, est-ce un souci ?');
  sendMessage(active.id, karim.id, 'Bonjour ! Aucun souci, j’ai l’habitude des traitements. Envoyez-moi l’ordonnance.');

  // strays
  reportStray({ reporterId: yacine.id, locationText: 'Rue Didouche Mourad, Alger', condition: 'hungry', description: 'Chaton roux très maigre près de la boulangerie.' });
  reportStray({ reporterId: amina.id, locationText: 'Parc de Ben Aknoun', condition: 'injured', description: 'Chien boiteux, patte avant droite.' });
  reportStray({ reporterId: yacine.id, locationText: 'Bab El Oued, près du marché', condition: 'ok', description: 'Chienne sociable avec ses trois chiots.' });

  // adoptions
  createAdoption({ posterId: refuge.id, petName: 'Luna', species: 'chat', ageYears: 2, story: 'Recueillie en janvier, stérilisée et vaccinée. Très câline.', city: 'Alger' });
  createAdoption({ posterId: refuge.id, petName: 'Simba', species: 'chat', ageYears: 1, story: 'Joueur et curieux, s’entend bien avec les autres chats.', city: 'Alger' });
  createAdoption({ posterId: refuge.id, petName: 'Bella', species: 'chien', ageYears: 3, story: 'Douce avec les enfants, a besoin d’un jardin.', city: 'Alger' });
  createAdoption({ posterId: yacine.id, petName: 'Titi', species: 'oiseau', ageYears: 2, story: 'Je déménage à l’étranger, je cherche une bonne famille pour Titi.', city: 'Alger' });

  useDB.setState({ seeded: true, currentUserId: null });
}

export function resetAndReseed(): void {
  useDB.setState(initialDBState, true);
  seedIfNeeded();
}
