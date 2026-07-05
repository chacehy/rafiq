import { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Pressable, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShallow } from 'zustand/react/shallow';
import { Screen, Card, Button, EmptyState, TextField } from '../../../src/components/ui';
import { colors, spacing } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useDB } from '../../../src/store/db';
import { useCurrentUser } from '../../../src/repo/users';
import { setBookingStatus } from '../../../src/repo/bookings';
import { sendMessage } from '../../../src/repo/messages';
import { addReview } from '../../../src/repo/reviews';

export default function BookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useCurrentUser();
  const booking = useDB((s) => s.bookings.find((b) => b.id === id));
  const listing = useDB((s) => s.listings.find((l) => l.id === booking?.listingId));
  // useShallow: allocating selectors must not return a fresh reference per snapshot (zustand v5)
  const pets = useDB(useShallow((s) => s.pets.filter((p) => booking?.petIds.includes(p.id))));
  const messages = useDB(useShallow((s) => s.messages.filter((m) => m.bookingId === id)));
  const alreadyReviewed = useDB((s) => s.reviews.some((r) => r.bookingId === id && r.authorId === user?.id));
  const [draft, setDraft] = useState('');
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');

  if (!booking || !listing) return <Screen><EmptyState title={t('booking.empty')} /></Screen>;
  const isGuardian = user?.id === listing.userId;
  const isOwner = user?.id === booking.ownerId;

  // repo functions throw on stale-UI races (e.g. double-tap after a transition) — never let that crash the screen
  const safely = (action: () => void) => {
    try { action(); } catch { Alert.alert(t('common.actionFailed')); }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.md }}>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700' }}>{listing.title}</Text>
          <Text style={{ color: colors.textDim, marginVertical: spacing.sm }}>
            {booking.startDate} → {booking.endDate} · {pets.map((p) => p.name).join(', ')}
          </Text>
          <Card><Text style={{ color: colors.accent }}>{t(`booking.status.${booking.status}`)}</Text></Card>

          <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
            {isGuardian && booking.status === 'requested' && (
              <>
                <Button title={t('booking.accept')} onPress={() => safely(() => setBookingStatus(booking.id, 'accepted'))} />
                <Button title={t('booking.decline')} variant="danger" onPress={() => safely(() => setBookingStatus(booking.id, 'declined'))} />
              </>
            )}
            {isGuardian && booking.status === 'accepted' && (
              <Button title={t('booking.complete')} onPress={() => safely(() => setBookingStatus(booking.id, 'completed'))} />
            )}
            {isOwner && (booking.status === 'requested' || booking.status === 'accepted') && (
              <Button title={t('booking.cancel')} variant="danger" onPress={() => safely(() => setBookingStatus(booking.id, 'cancelled'))} />
            )}
          </View>

          {isOwner && booking.status === 'completed' && !alreadyReviewed && (
            <Card style={{ marginTop: spacing.md }}>
              <Text style={{ color: colors.text, fontWeight: '700', marginBottom: spacing.sm }}>{t('review.title')}</Text>
              <View style={{ flexDirection: 'row', marginBottom: spacing.sm }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable key={n} onPress={() => setRating(n)}>
                    <Ionicons
                      name={n <= rating ? 'star' : 'star-outline'}
                      size={28}
                      color={colors.accent}
                      style={{ marginRight: 4 }}
                    />
                  </Pressable>
                ))}
              </View>
              <TextField value={reviewText} onChangeText={setReviewText} placeholder={t('review.text')} multiline style={{ marginBottom: spacing.sm }} />
              <Button
                title={t('review.submit')} disabled={rating === 0 || !reviewText.trim()}
                onPress={() => safely(() => {
                  addReview({ bookingId: booking.id, authorId: user!.id, rating, text: reviewText.trim() });
                  Alert.alert(t('review.thanks'));
                })}
              />
            </Card>
          )}

          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700', marginTop: spacing.lg, marginBottom: spacing.sm }}>{t('chat.title')}</Text>
          {messages.map((m) => {
            const mine = m.senderId === user?.id;
            return (
              <View key={m.id} style={{
                alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '80%',
                backgroundColor: mine ? colors.accentDim : colors.surfaceHigh,
                borderRadius: 12, padding: spacing.sm, marginBottom: spacing.xs,
              }}>
                <Text style={{ color: colors.text }}>{m.text}</Text>
              </View>
            );
          })}
          {(isOwner || isGuardian) && user && (
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
              <TextField value={draft} onChangeText={setDraft} placeholder={t('chat.placeholder')} style={{ flex: 1 }} />
              <Button title={t('common.send')} disabled={!draft.trim()} onPress={() => safely(() => { sendMessage(booking.id, user.id, draft); setDraft(''); })} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
