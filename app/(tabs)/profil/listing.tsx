import { useState } from 'react';
import { View, Text, ScrollView, Image, Switch, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, TextField, Field, Chip, Card } from '../../../src/components/ui';
import { colors, spacing, radius } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useCurrentUser } from '../../../src/repo/users';
import { upsertMyListing, getListingByUser } from '../../../src/repo/listings';
import { pickImage } from '../../../src/repo/images';
import { ALL_SPECIES, AMENITY_KEYS, type Amenities, type DateRange, type Species } from '../../../src/types';

const DEFAULT_AMENITIES: Amenities = {
  foodProvided: false, fencedYard: false, otherAnimals: false, hasKids: false, medsExperience: false,
};

export default function ListingForm() {
  const router = useRouter();
  const user = useCurrentUser();
  const existing = user ? getListingByUser(user.id) : undefined;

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

  const save = () => {
    if (!user) return;
    upsertMyListing(user.id, {
      title: title.trim(), description: description.trim(), photoUri,
      acceptedSpecies: species, amenities, pricePerNight: Number(price),
      city: city.trim(), availability,
    });
    router.back();
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: spacing.md }}>{t('listing.title')}</Text>
        <Field label={t('listing.photo')}>
          {photoUri ? <Image source={{ uri: photoUri }} style={{ width: '100%', height: 160, borderRadius: radius.md, marginBottom: spacing.sm }} /> : null}
          <Button title={t('listing.choosePhoto')} variant="ghost" onPress={async () => setPhotoUri(await pickImage() ?? photoUri)} />
        </Field>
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
              <Card><Text style={{ color: colors.text }}>{r.start} → {r.end}  ✕</Text></Card>
            </Pressable>
          ))}
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <TextField value={from} onChangeText={setFrom} placeholder={t('listing.from')} style={{ flex: 1 }} />
            <TextField value={to} onChangeText={setTo} placeholder={t('listing.to')} style={{ flex: 1 }} />
          </View>
          <View style={{ marginTop: spacing.sm }}>
            <Button
              title={t('listing.addRange')} variant="ghost"
              disabled={!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || from >= to}
              onPress={() => { setAvailability((cur) => [...cur, { start: from, end: to }]); setFrom(''); setTo(''); }}
            />
          </View>
        </Field>
        <Button title={t('common.save')} disabled={!valid} onPress={save} />
      </ScrollView>
    </Screen>
  );
}
