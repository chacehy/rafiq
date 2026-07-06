export type Role = 'owner' | 'guardian' | 'shelter';
export type Species = 'chat' | 'chien' | 'oiseau' | 'autre';
export const ALL_SPECIES: Species[] = ['chat', 'chien', 'oiseau', 'autre'];

export interface BaseEntity { id: string; createdAt: string; }

export interface User extends BaseEntity {
  name: string; role: Role; city: string; bio?: string; avatarColor: string;
}

export interface Pet extends BaseEntity {
  ownerId: string; name: string; species: Species; breed?: string;
  ageYears?: number; photoUri?: string; notes?: string;
}

export interface Amenities {
  foodProvided: boolean; fencedYard: boolean; otherAnimals: boolean;
  hasKids: boolean; medsExperience: boolean;
}
export const AMENITY_KEYS = ['foodProvided', 'fencedYard', 'otherAnimals', 'hasKids', 'medsExperience'] as const;

export interface DateRange { start: string; end: string; }

export interface GuardianListing extends BaseEntity {
  userId: string; title: string; description: string; photoUri?: string;
  acceptedSpecies: Species[]; amenities: Amenities; pricePerNight: number;
  latitude: number; longitude: number;
  city: string; availability: DateRange[];
}

export type BookingStatus = 'requested' | 'accepted' | 'declined' | 'completed' | 'cancelled';

export interface Booking extends BaseEntity {
  ownerId: string; listingId: string; petIds: string[];
  startDate: string; endDate: string; status: BookingStatus;
}

export interface Message extends BaseEntity { bookingId: string; senderId: string; text: string; }

export interface Review extends BaseEntity {
  bookingId: string; listingId: string; authorId: string; rating: number; text: string;
}

export type StrayStatus = 'open' | 'taken_care_of';
export type StrayCondition = 'injured' | 'hungry' | 'sick' | 'ok';
export const ALL_STRAY_CONDITIONS: StrayCondition[] = ['injured', 'hungry', 'sick', 'ok'];
export interface StrayReport extends BaseEntity {
  reporterId: string; photoUri?: string; locationText: string;
  condition: StrayCondition; description?: string; status: StrayStatus;
}

export type AdoptionStatus = 'available' | 'adopted';
export interface AdoptionListing extends BaseEntity {
  posterId: string; petName: string; species: Species; ageYears?: number;
  photoUri?: string; story: string; city: string; status: AdoptionStatus;
}
