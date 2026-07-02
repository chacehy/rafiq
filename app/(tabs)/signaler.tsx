import { useState } from 'react';
import { View, Text, ScrollView, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, TextField, Field, Chip, EmptyState } from '../../src/components/ui';
import { colors, spacing, radius } from '../../src/theme';
import { t } from '../../src/i18n';
import { useCurrentUser } from '../../src/repo/users';
import { reportStray } from '../../src/repo/strays';
import { pickImage } from '../../src/repo/images';

const CONDITIONS = ['injured', 'hungry', 'sick', 'ok'] as const;

export default function Signaler() {
  const router = useRouter();
  const user = useCurrentUser();
  const [photoUri, setPhotoUri] = useState<string>();
  const [location, setLocation] = useState('');
  const [condition, setCondition] = useState<string>('');
  const [description, setDescription] = useState('');

  if (!user) {
    return (
      <Screen>
        <EmptyState title={t('common.needAccount')} action={<Button title={t('common.goToProfile')} onPress={() => router.push('/profil')} />} />
      </Screen>
    );
  }

  const submit = () => {
    reportStray({ reporterId: user.id, photoUri, locationText: location, condition, description: description.trim() || undefined });
    Alert.alert(t('stray.sent'));
    setPhotoUri(undefined); setLocation(''); setCondition(''); setDescription('');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: '700' }}>{t('stray.title')}</Text>
        <Text style={{ color: colors.textDim, marginBottom: spacing.lg }}>{t('stray.subtitle')}</Text>
        <Field label={t('stray.photo')}>
          {photoUri ? <Image source={{ uri: photoUri }} style={{ width: '100%', height: 180, borderRadius: radius.md, marginBottom: spacing.sm }} /> : null}
          <Button title={t('stray.addPhoto')} variant="ghost" onPress={async () => setPhotoUri(await pickImage() ?? photoUri)} />
        </Field>
        <Field label={t('stray.location')}>
          <TextField value={location} onChangeText={setLocation} placeholder={t('stray.locationPlaceholder')} />
        </Field>
        <Field label={t('stray.condition')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {CONDITIONS.map((c) => (
              <Chip key={c} label={t(`stray.conditions.${c}`)} selected={condition === t(`stray.conditions.${c}`)} onPress={() => setCondition(t(`stray.conditions.${c}`))} />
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
