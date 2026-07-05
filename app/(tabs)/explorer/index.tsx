import { useState } from 'react';
import { View, Text, FlatList, Image, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card, TextField, Chip, EmptyState, Stars } from '../../../src/components/ui';
import { colors, spacing, radius } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useDB } from '../../../src/store/db';
import { filterListings } from '../../../src/repo/listings';
import { isRange } from '../../../src/repo/dates';
import { ALL_SPECIES, type Species } from '../../../src/types';

export default function Explorer() {
  const router = useRouter();
  const [species, setSpecies] = useState<Species | undefined>();
  const [city, setCity] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  // subscribe to the arrays themselves: every mutation replaces them, so in-place
  // edits (e.g. a price change that keeps the count identical) re-render too
  useDB((s) => s.listings);
  useDB((s) => s.bookings);
  const users = useDB((s) => s.users);
  const reviews = useDB((s) => s.reviews);

  const datesOk = isRange(from, to);
  const results = filterListings({
    species, city: city || undefined,
    start: datesOk ? from : undefined, end: datesOk ? to : undefined,
  });

  return (
    <Screen>
      <View style={{ padding: spacing.md, flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: spacing.md }}>{t('explorer.title')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          <Chip label={t('explorer.all')} selected={!species} onPress={() => setSpecies(undefined)} />
          {ALL_SPECIES.map((sp) => (
            <Chip key={sp} label={t(`species.${sp}`)} selected={species === sp} onPress={() => setSpecies(species === sp ? undefined : sp)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.sm }}>
          <TextField value={city} onChangeText={setCity} placeholder={t('explorer.cityFilter')} style={{ flex: 1 }} />
          <TextField value={from} onChangeText={setFrom} placeholder={t('explorer.from')} style={{ flex: 1 }} />
          <TextField value={to} onChangeText={setTo} placeholder={t('explorer.to')} style={{ flex: 1 }} />
        </View>
        {results.length === 0 ? (
          <EmptyState title={t('explorer.empty')} subtitle={t('explorer.emptySub')} />
        ) : (
          <FlatList
            data={results}
            keyExtractor={(l) => l.id}
            renderItem={({ item }) => {
              const guardian = users.find((u) => u.id === item.userId);
              const rs = reviews.filter((r) => r.listingId === item.id);
              const avg = rs.length ? rs.reduce((sum, r) => sum + r.rating, 0) / rs.length : null;
              return (
                <Pressable onPress={() => router.push(`/explorer/${item.id}`)}>
                  <Card>
                    {item.photoUri ? <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: 140, borderRadius: radius.sm, marginBottom: spacing.sm }} /> : null}
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{item.title}</Text>
                    <Text style={{ color: colors.textDim, fontSize: 13, marginVertical: 2 }}>
                      {guardian?.name} · {item.city} · {item.acceptedSpecies.map((sp) => t(`species.${sp}`)).join(', ')}
                    </Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ color: colors.accent, fontWeight: '700' }}>{item.pricePerNight} {t('common.perNight')}</Text>
                      {avg != null && <Stars rating={avg} />}
                    </View>
                  </Card>
                </Pressable>
              );
            }}
          />
        )}
      </View>
    </Screen>
  );
}
