import { useState } from 'react';
import { View, Text, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, TextField, Field, Chip } from '../../../src/components/ui';
import { colors, spacing, radius } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useCurrentUser } from '../../../src/repo/users';
import { createAdoption } from '../../../src/repo/adoptions';
import { pickImage } from '../../../src/repo/images';
import { ALL_SPECIES, type Species } from '../../../src/types';

export default function NewAdoption() {
  const router = useRouter();
  const user = useCurrentUser();
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState<Species>('chat');
  const [age, setAge] = useState('');
  const [story, setStory] = useState('');
  const [city, setCity] = useState(user?.city ?? '');
  const [photoUri, setPhotoUri] = useState<string>();

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: spacing.md }}>{t('adoption.post')}</Text>
        <Field label={t('adoption.photo')}>
          {photoUri ? <Image source={{ uri: photoUri }} style={{ width: '100%', height: 160, borderRadius: radius.md, marginBottom: spacing.sm }} /> : null}
          <Button title={t('adoption.choosePhoto')} variant="ghost" onPress={async () => setPhotoUri(await pickImage() ?? photoUri)} />
        </Field>
        <Field label={t('adoption.petName')}><TextField value={petName} onChangeText={setPetName} /></Field>
        <Field label={t('pets.species')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {ALL_SPECIES.map((sp) => <Chip key={sp} label={t(`species.${sp}`)} selected={species === sp} onPress={() => setSpecies(sp)} />)}
          </View>
        </Field>
        <Field label={t('adoption.age')}><TextField value={age} onChangeText={setAge} keyboardType="number-pad" /></Field>
        <Field label={t('profil.city')}><TextField value={city} onChangeText={setCity} /></Field>
        <Field label={t('adoption.story')}><TextField value={story} onChangeText={setStory} multiline style={{ minHeight: 80 }} /></Field>
        <Button
          title={t('adoption.post')} disabled={!petName.trim() || !story.trim() || !city.trim()}
          onPress={() => {
            if (!user) return;
            createAdoption({ posterId: user.id, petName, species, ageYears: age ? Number(age) : undefined, photoUri, story, city: city.trim() });
            router.back();
          }}
        />
      </ScrollView>
    </Screen>
  );
}
