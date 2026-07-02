import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  User, Pet, GuardianListing, Booking, Message, Review, StrayReport, AdoptionListing,
} from '../types';

export interface DBState {
  schemaVersion: number;
  seeded: boolean;
  currentUserId: string | null;
  users: User[]; pets: Pet[]; listings: GuardianListing[]; bookings: Booking[];
  messages: Message[]; reviews: Review[]; strays: StrayReport[]; adoptions: AdoptionListing[];
}

export const initialDBState: DBState = {
  schemaVersion: 1, seeded: false, currentUserId: null,
  users: [], pets: [], listings: [], bookings: [],
  messages: [], reviews: [], strays: [], adoptions: [],
};

export const useDB = create<DBState>()(
  persist(() => initialDBState, {
    name: 'rafiq-db',
    version: 1,
    storage: createJSONStorage(() => AsyncStorage),
  })
);

export function resetDB(): void {
  useDB.setState(initialDBState, true);
}
