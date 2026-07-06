import { useState } from 'react';
import { View, Text, ScrollView, Switch, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Button, TextField, Field, Chip, Card, EmptyState } from '../../../src/components/ui';
import { PhotoPickerField } from '../../../src/components/PhotoPickerField';
import { colors, spacing } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useCurrentUser } from '../../../src/repo/users';
import { upsertMyListing, getListingByUser } from '../../../src/repo/listings';
import { isRange } from '../../../src/repo/dates';
import * as Location from 'expo-location';
import { ALGIERS_CENTER } from '../../../src/repo/geo';
import { ALL_SPECIES, AMENITY_KEYS, type Amenities, type DateRange, type Species } from '../../../src/types';

const DEFAULT_AMENITIES: Amenities = {
  foodProvided: false, fencedYard: false, otherAnimals: false, hasKids: false, medsExperience: false,
};

export default function ListingForm() {
  const router = useRouter();
  const user = useCurrentUser();
  const existing = user ? getListingByUser(user.id) : undefined;
  const isGuardian = user?.role === 'guardian';

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [price, setPrice] = useState(existing?.pricePerNight.toString() ?? '');
  const [city, setCity] = useState(existing?.city ?? user?.city ?? '');
  const [species, setSpecies] = useState<Species[]>(existing?.acceptedSpecies ?? []);
  const [amenities, setAmenities] = useState<Amenities>(existing?.amenities ?? DEFAULT_AMENITIES);
  const [availability, setAvailability] = useState<DateRange[]>(existing?.availability ?? []);
  const [photoUri, setPhotoUri] = useState(existing?.photoUri);
  const [from, setFrom] = useState(''); const [to, setTo] = useState('');

  const toggleSpecies = (sp: Species) =>
    setSpecies((cur) => (cur.includes(sp) ? cur.filter((x) => x !== sp) : [...cur, sp]));

  const valid = title.trim() && description.trim() && Number(price) > 0 && species.length > 0 && availability.length > 0;

  const save = async () => {
    if (!user) return;
    let coords = ALGIERS_CENTER;
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({});
        coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      }
    } catch { /* keep fallback */ }
    upsertMyListing(user.id, {
      title: title.trim(), description: description.trim(), photoUri,
      acceptedSpecies: species, amenities, pricePerNight: Number(price),
      latitude: coords.latitude, longitude: coords.longitude,
      city: city.trim(), availability,
    });
    router.back();
  };

  if (!user || !isGuardian) {
    return (
      <Screen>
        <EmptyState title={t('listing.guardianOnly')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: spacing.md }}>{t('listing.title')}</Text>
        <PhotoPickerField label={t('listing.photo')} buttonTitle={t('listing.choosePhoto')} uri={photoUri} onChange={setPhotoUri} />
        <Field label={t('listing.listingTitle')}><TextField value={title} onChangeText={setTitle} /></Field>
        <Field label={t('listing.description')}><TextField value={description} onChangeText={setDescription} multiline style={{ minHeight: 80 }} /></Field>
        <Field label={t('profil.city')}><TextField value={city} onChangeText={setCity} /></Field>
        <Field label={t('listing.price')}><TextField value={price} onChangeText={setPrice} keyboardType="number-pad" /></Field>
        <Field label={t('listing.acceptedSpecies')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {ALL_SPECIES.map((sp) => <Chip key={sp} label={t(`species.${sp}`)} selected={species.includes(sp)} onPress={() => toggleSpecies(sp)} />)}
          </View>
        </Field>
        <Field label={t('listing.amenities')}>
          {AMENITY_KEYS.map((k) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.xs }}>
              <Text style={{ color: colors.text }}>{t(`listing.amenity.${k}`)}</Text>
              <Switch
                value={amenities[k]}
                onValueChange={(v) => setAmenities((a) => ({ ...a, [k]: v }))}
                trackColor={{ false: colors.surfaceHigh, true: colors.accentDim }}
                thumbColor={amenities[k] ? colors.accent : colors.textDim}
              />
            </View>
          ))}
        </Field>
        <Field label={t('listing.availability')}>
          {availability.map((r, i) => (
            <Pressable key={`${r.start}-${i}`} onPress={() => setAvailability((cur) => cur.filter((_, j) => j !== i))}>
              <Card>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: colors.text }}>{r.start} → {r.end}</Text>
                  <Ionicons name="close-outline" size={16} color={colors.textDim} />
                </View>
              </Card>
            </Pressable>
          ))}
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <TextField value={from} onChangeText={setFrom} placeholder={t('listing.from')} style={{ flex: 1 }} />
            <TextField value={to} onChangeText={setTo} placeholder={t('listing.to')} style={{ flex: 1 }} />
          </View>
          <View style={{ marginTop: spacing.sm }}>
            <Button
              title={t('listing.addRange')} variant="ghost"
              disabled={!isRange(from, to)}
              onPress={() => { setAvailability((cur) => [...cur, { start: from, end: to }]); setFrom(''); setTo(''); }}
            />
          </View>
        </Field>
        <Button title={t('common.save')} disabled={!valid} onPress={save} />
      </ScrollView>
    </Screen>
  );
}
