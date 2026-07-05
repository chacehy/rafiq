import { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, TextField, Field, Chip, EmptyState } from '../../src/components/ui';
import { PhotoPickerField } from '../../src/components/PhotoPickerField';
import { colors, spacing } from '../../src/theme';
import { t } from '../../src/i18n';
import { useCurrentUser } from '../../src/repo/users';
import { reportStray } from '../../src/repo/strays';
import { ALL_STRAY_CONDITIONS, type StrayCondition } from '../../src/types';

export default function Signaler() {
  const router = useRouter();
  const user = useCurrentUser();
  const [photoUri, setPhotoUri] = useState<string>();
  const [location, setLocation] = useState('');
  const [condition, setCondition] = useState<StrayCondition | null>(null);
  const [description, setDescription] = useState('');

  if (!user) {
    return (
      <Screen>
        <EmptyState title={t('common.needAccount')} action={<Button title={t('common.goToProfile')} onPress={() => router.push('/profil')} />} />
      </Screen>
    );
  }

  const submit = () => {
    if (!condition) return;
    reportStray({ reporterId: user.id, photoUri, locationText: location, condition, description: description.trim() || undefined });
    Alert.alert(t('stray.sent'));
    setPhotoUri(undefined); setLocation(''); setCondition(null); setDescription('');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: '700' }}>{t('stray.title')}</Text>
        <Text style={{ color: colors.textDim, marginBottom: spacing.lg }}>{t('stray.subtitle')}</Text>
        <PhotoPickerField label={t('stray.photo')} buttonTitle={t('stray.addPhoto')} uri={photoUri} onChange={setPhotoUri} height={180} />
        <Field label={t('stray.location')}>
          <TextField value={location} onChangeText={setLocation} placeholder={t('stray.locationPlaceholder')} />
        </Field>
        <Field label={t('stray.condition')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {ALL_STRAY_CONDITIONS.map((c) => (
              <Chip key={c} label={t(`stray.conditions.${c}`)} selected={condition === c} onPress={() => setCondition(c)} />
            ))}
          </View>
        </Field>
        <Field label={t('stray.description')}>
          <TextField value={description} onChangeText={setDescription} multiline />
        </Field>
        <Button title={t('stray.submit')} disabled={!location.trim() || !condition} onPress={submit} />
      </ScrollView>
    </Screen>
  );
}
