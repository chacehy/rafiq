import { useState } from 'react';
import { View, Text, ScrollView, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen, Button, TextField, Field, Chip } from '../../../src/components/ui';
import { colors, spacing, radius } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useDB } from '../../../src/store/db';
import { useCurrentUser } from '../../../src/repo/users';
import { createPet, updatePet, deletePet } from '../../../src/repo/pets';
import { pickImage } from '../../../src/repo/images';
import { ALL_SPECIES, type Species } from '../../../src/types';

export default function PetForm() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const user = useCurrentUser();
  const existing = useDB((s) => s.pets.find((p) => p.id === id));

  const [name, setName] = useState(existing?.name ?? '');
  const [species, setSpecies] = useState<Species>(existing?.species ?? 'chat');
  const [breed, setBreed] = useState(existing?.breed ?? '');
  const [age, setAge] = useState(existing?.ageYears?.toString() ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [photoUri, setPhotoUri] = useState(existing?.photoUri);

  const save = () => {
    const data = {
      name: name.trim(), species, breed: breed.trim() || undefined,
      ageYears: age ? Number(age) : undefined, notes: notes.trim() || undefined, photoUri,
    };
    if (existing) updatePet(existing.id, data);
    else if (user) createPet({ ownerId: user.id, ...data });
    router.back();
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: spacing.md }}>
          {existing ? t('common.edit') : t('pets.addPet')}
        </Text>
        <Field label={t('pets.photo')}>
          {photoUri ? <Image source={{ uri: photoUri }} style={{ width: 96, height: 96, borderRadius: radius.md, marginBottom: spacing.sm }} /> : null}
          <Button title={t('pets.choosePhoto')} variant="ghost" onPress={async () => setPhotoUri(await pickImage() ?? photoUri)} />
        </Field>
        <Field label={t('pets.name')}><TextField value={name} onChangeText={setName} /></Field>
        <Field label={t('pets.species')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {ALL_SPECIES.map((sp) => <Chip key={sp} label={t(`species.${sp}`)} selected={species === sp} onPress={() => setSpecies(sp)} />)}
          </View>
        </Field>
        <Field label={t('pets.breed')}><TextField value={breed} onChangeText={setBreed} /></Field>
        <Field label={t('pets.age')}><TextField value={age} onChangeText={setAge} keyboardType="number-pad" /></Field>
        <Field label={t('pets.notes')}><TextField value={notes} onChangeText={setNotes} multiline /></Field>
        <Button title={t('common.save')} disabled={!name.trim()} onPress={save} />
        {existing ? (
          <View style={{ marginTop: spacing.sm }}>
            <Button title={t('common.delete')} variant="danger" onPress={() => { deletePet(existing.id); router.back(); }} />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
