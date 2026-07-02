import { useDB } from '../store/db';
import { newId, nowISO } from './ids';
import type { Message } from '../types';

export function sendMessage(bookingId: string, senderId: string, text: string): Message {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('empty_message');
  if (!useDB.getState().bookings.some((b) => b.id === bookingId)) throw new Error('booking_not_found');
  const msg: Message = { id: newId(), createdAt: nowISO(), bookingId, senderId, text: trimmed };
  useDB.setState((s) => ({ messages: [...s.messages, msg] }));
  return msg;
}

export function listMessages(bookingId: string): Message[] {
  return useDB.getState().messages.filter((m) => m.bookingId === bookingId);
}
