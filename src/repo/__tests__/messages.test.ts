import { resetDB, useDB } from '../../store/db';
import { sendMessage, listMessages } from '../messages';
import type { Booking } from '../../types';

const booking: Booking = {
  id: 'B1', createdAt: '', ownerId: 'o', listingId: 'l', petIds: [],
  startDate: '2026-07-01', endDate: '2026-07-05', status: 'accepted',
};

beforeEach(() => { resetDB(); useDB.setState({ bookings: [booking] }); });

test('sendMessage appends; listMessages returns in order', () => {
  sendMessage('B1', 'o', 'Bonjour !');
  sendMessage('B1', 'g', 'Salam !');
  expect(listMessages('B1').map((m) => m.text)).toEqual(['Bonjour !', 'Salam !']);
});

test('rejects empty text and unknown booking', () => {
  expect(() => sendMessage('B1', 'o', '   ')).toThrow('empty_message');
  expect(() => sendMessage('NOPE', 'o', 'hi')).toThrow('booking_not_found');
});
