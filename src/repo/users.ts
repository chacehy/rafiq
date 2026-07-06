import { useDB } from '../store/db';
import { newId, nowISO } from './ids';
import type { Role, User } from '../types';
import { t } from '../i18n';

const AVATAR_COLORS = ['#F0A47E', '#A8C3B1', '#A9BCD4', '#D4A9C0', '#E3C08D'];

export function createUser(input: { name: string; role: Role; city: string; bio?: string }): User {
  const user: User = {
    id: newId(), createdAt: nowISO(),
    avatarColor: AVATAR_COLORS[useDB.getState().users.length % AVATAR_COLORS.length],
    ...input,
  };
  useDB.setState((s) => ({
    users: [...s.users, user],
    currentUserId: s.currentUserId ?? user.id,
  }));
  return user;
}

export function switchUser(id: string): void {
  if (!useDB.getState().users.some((u) => u.id === id)) throw new Error('user_not_found');
  useDB.setState({ currentUserId: id });
}

export function getCurrentUser(): User | null {
  const s = useDB.getState();
  return s.users.find((u) => u.id === s.currentUserId) ?? null;
}

export function useCurrentUser(): User | null {
  return useDB((s) => s.users.find((u) => u.id === s.currentUserId) ?? null);
}

export function roleLabel(role: Role): string {
  return t(`roles.${role}`);
}
