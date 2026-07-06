import { useState } from 'react';
import { View, Text, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Card, TextField, Chip, Button } from '../../../src/components/ui';
import { RafiqMap, type MapPin } from '../../../src/components/RafiqMap';
import { SpringPressable } from '../../../src/components/SpringPressable';
import { colors, spacing, radius } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useDB } from '../../../src/store/db';
import { filterListings } from '../../../src/repo/listings';
import { isRange } from '../../../src/repo/dates';
import { distanceKm, formatKm, ALGIERS_CENTER } from '../../../src/repo/geo';
import { useUserLocation } from '../../../src/hooks/useUserLocation';
import { ALL_SPECIES, type Species } from '../../../src/types';

export default function Explorer() {
  const router = useRouter();
  const [species, setSpecies] = useState<Species | undefined>();
  const [showDates, setShowDates] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // subscribe to the arrays themselves: every mutation replaces them (zustand v5)
  useDB((s) => s.listings);
  useDB((s) => s.bookings);
  const users = useDB((s) => s.users);
  const { coords, granted } = useUserLocation();

  const datesOk = isRange(from, to);
  const results = filterListings({
    species,
    start: datesOk ? from : undefined, end: datesOk ? to : undefined,
  });

  const pins: MapPin[] = results.map((l) => {
    const guardian = users.find((u) => u.id === l.userId);
    return {
      id: l.id, latitude: l.latitude, longitude: l.longitude,
      photoUri: l.photoUri,
      fallbackChar: (guardian?.name ?? '?').slice(0, 1).toUpperCase(),
      color: guardian?.avatarColor ?? colors.accent,
      priceLabel: `${l.pricePerNight} DA`,
    };
  });

  const selected = results.find((l) => l.id === selectedId);
  const selectedGuardian = selected ? users.find((u) => u.id === selected.userId) : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <RafiqMap
        center={coords ?? ALGIERS_CENTER}
        userLocation={coords}
        pins={pins}
        onPinPress={(id) => setSelectedId(id)}
      />

      {/* floating filters */}
      <SafeAreaView edges={['top']} style={{ position: 'absolute', top: 0, left: 0, right: 0 }} pointerEvents="box-none">
        <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.sm }} pointerEvents="box-none">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            <Chip label={t('explorer.all')} selected={!species} onPress={() => setSpecies(undefined)} />
            {ALL_SPECIES.map((sp) => (
              <Chip key={sp} label={t(`species.${sp}`)} selected={species === sp}
                onPress={() => setSpecies(species === sp ? undefined : sp)} />
            ))}
            <Chip label={t('explorer.dates')} selected={datesOk || showDates} onPress={() => setShowDates((v) => !v)} />
          </View>
          {showDates && (
            <Card style={{ marginTop: spacing.xs }}>
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <TextField value={from} onChangeText={setFrom} placeholder={t('explorer.from')} style={{ flex: 1 }} />
                <TextField value={to} onChangeText={setTo} placeholder={t('explorer.to')} style={{ flex: 1 }} />
              </View>
            </Card>
          )}
        </View>
      </SafeAreaView>

      {/* preview card */}
      {selected && (
        <Animated.View
          entering={SlideInDown.springify().damping(18)}
          exiting={SlideOutDown}
          style={{ position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.lg }}
        >
          <Card style={{ borderRadius: radius.xl }}>
            <SpringPressable onPress={() => setSelectedId(null)}
              style={{ position: 'absolute', top: spacing.sm, right: spacing.sm, zIndex: 1, padding: spacing.xs }}>
              <Ionicons name="close-outline" size={20} color={colors.textDim} />
            </SpringPressable>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              {selected.photoUri ? (
                <Image source={{ uri: selected.photoUri }} style={{ width: 72, height: 72, borderRadius: radius.md }} />
              ) : (
                <View style={{ width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.surfaceHigh,
                  alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="paw-outline" size={28} color={colors.textDim} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }} numberOfLines={1}>{selected.title}</Text>
                <Text style={{ color: colors.textDim, fontSize: 13, marginVertical: 2 }} numberOfLines={1}>
                  {selectedGuardian?.name} · {selected.city}
                  {granted && coords ? ` · ${formatKm(distanceKm(coords, selected))}` : ''}
                </Text>
                <Text style={{ color: colors.accent, fontWeight: '700' }}>
                  {selected.pricePerNight} {t('common.perNight')}
                </Text>
              </View>
            </View>
            <View style={{ marginTop: spacing.md }}>
              <Button title={t('explorer.details')} onPress={() => router.push(`/explorer/${selected.id}`)} />
            </View>
          </Card>
        </Animated.View>
      )}
    </View>
  );
}
