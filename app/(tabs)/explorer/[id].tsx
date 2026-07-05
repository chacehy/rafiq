import { useState } from 'react';
import { View, Text, ScrollView, Image, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useShallow } from 'zustand/react/shallow';
import { Screen, Card, Button, TextField, Field, Chip, EmptyState, Stars, Avatar } from '../../../src/components/ui';
import { colors, spacing, radius } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useDB } from '../../../src/store/db';
import { useCurrentUser } from '../../../src/repo/users';
import { requestBooking } from '../../../src/repo/bookings';
import { isRange } from '../../../src/repo/dates';
import { AMENITY_KEYS } from '../../../src/types';

export default function ListingDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const listing = useDB((s) => s.listings.find((l) => l.id === id));
  const guardian = useDB((s) => s.users.find((u) => u.id === listing?.userId));
  // useShallow: allocating selectors must not return a fresh reference per snapshot (zustand v5)
  const reviews = useDB(useShallow((s) => s.reviews.filter((r) => r.listingId === id)));
  const users = useDB((s) => s.users);
  const user = useCurrentUser();
  const myPets = useDB(useShallow((s) => s.pets.filter((p) => p.ownerId === user?.id)));

  const [petIds, setPetIds] = useState<string[]>([]);
  const [from, setFrom] = useState(''); const [to, setTo] = useState('');

  if (!listing || !guardian) return <Screen><EmptyState title={t('explorer.empty')} /></Screen>;

  const nights = isRange(from, to)
    ? (new Date(to).getTime() - new Date(from).getTime()) / 86_400_000 : 0;
  const canRequest = user?.role !== 'shelter' && user?.id !== guardian.id;

  const submit = () => {
    if (!user) return;
    try {
      requestBooking({ ownerId: user.id, listingId: listing.id, petIds, startDate: from, endDate: to });
      Alert.alert(t('booking.sent'));
      router.back();
    } catch (e) {
      const code = e instanceof Error ? e.message : 'invalid_dates';
      Alert.alert(t(`booking.errors.${code}`));
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        {listing.photoUri ? <Image source={{ uri: listing.photoUri }} style={{ width: '100%', height: 180, borderRadius: radius.md, marginBottom: spacing.md }} /> : null}
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: '700' }}>{listing.title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: spacing.sm }}>
          <Avatar name={guardian.name} color={guardian.avatarColor} size={32} />
          <Text style={{ color: colors.textDim }}>{guardian.name} · {listing.city}</Text>
        </View>
        <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 18 }}>{listing.pricePerNight} {t('common.perNight')}</Text>
        <Text style={{ color: colors.text, marginVertical: spacing.md }}>{listing.description}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {listing.acceptedSpecies.map((sp) => <Chip key={sp} label={t(`species.${sp}`)} selected />)}
          {AMENITY_KEYS.filter((k) => listing.amenities[k]).map((k) => <Chip key={k} label={t(`listing.amenity.${k}`)} />)}
        </View>

        {reviews.length > 0 && (
          <View style={{ marginTop: spacing.md }}>
            <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing.sm }}>{t('booking.reviews')} ({reviews.length})</Text>
            {reviews.map((r) => (
              <Card key={r.id}>
                <Stars rating={r.rating} />
                <Text style={{ color: colors.text, marginTop: spacing.xs }}>{r.text}</Text>
                <Text style={{ color: colors.textDim, fontSize: 12, marginTop: spacing.xs }}>{users.find((u) => u.id === r.authorId)?.name}</Text>
              </Card>
            ))}
          </View>
        )}

        {canRequest && (
          <View style={{ marginTop: spacing.lg }}>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: spacing.md }}>{t('booking.request')}</Text>
            {!user ? (
              <EmptyState title={t('common.needAccount')} action={<Button title={t('common.goToProfile')} onPress={() => router.push('/profil')} />} />
            ) : (
              <>
                <Field label={t('booking.selectPets')}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                    {myPets.map((p) => (
                      <Chip key={p.id} label={p.name} selected={petIds.includes(p.id)}
                        onPress={() => setPetIds((cur) => cur.includes(p.id) ? cur.filter((x) => x !== p.id) : [...cur, p.id])} />
                    ))}
                  </View>
                </Field>
                <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md }}>
                  <TextField value={from} onChangeText={setFrom} placeholder={t('booking.from')} style={{ flex: 1 }} />
                  <TextField value={to} onChangeText={setTo} placeholder={t('booking.to')} style={{ flex: 1 }} />
                </View>
                {nights > 0 && (
                  <Text style={{ color: colors.textDim, marginBottom: spacing.sm }}>
                    {nights} {t('booking.nights')} · {t('booking.total')}: {nights * listing.pricePerNight} DA
                  </Text>
                )}
                <Button title={t('booking.request')} disabled={petIds.length === 0 || nights <= 0} onPress={submit} />
              </>
            )}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
