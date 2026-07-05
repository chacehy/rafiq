import { View, Text, FlatList, Image, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card, Button, EmptyState } from '../../../src/components/ui';
import { colors, spacing, radius } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useShallow } from 'zustand/react/shallow';
import { useDB } from '../../../src/store/db';
import { useCurrentUser } from '../../../src/repo/users';

export default function Pets() {
  const router = useRouter();
  const user = useCurrentUser();
  // useShallow: allocating selectors must not return a fresh reference per snapshot (zustand v5)
  const pets = useDB(useShallow((s) => s.pets.filter((p) => p.ownerId === user?.id)));

  return (
    <Screen>
      <View style={{ padding: spacing.md, flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: spacing.md }}>{t('pets.title')}</Text>
        {pets.length === 0 ? (
          <EmptyState
            title={t('pets.empty')} subtitle={t('pets.emptySub')}
            action={<Button title={t('pets.addPet')} onPress={() => router.push('/profil/pet-form')} />}
          />
        ) : (
          <>
            <FlatList
              data={pets}
              keyExtractor={(p) => p.id}
              renderItem={({ item }) => (
                <Pressable onPress={() => router.push({ pathname: '/profil/pet-form', params: { id: item.id } })}>
                  <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                    {item.photoUri
                      ? <Image source={{ uri: item.photoUri }} style={{ width: 48, height: 48, borderRadius: radius.sm }} />
                      : <View style={{ width: 48, height: 48, borderRadius: radius.sm, backgroundColor: colors.surfaceHigh }} />}
                    <View>
                      <Text style={{ color: colors.text, fontWeight: '600' }}>{item.name}</Text>
                      <Text style={{ color: colors.textDim, fontSize: 13 }}>
                        {t(`species.${item.species}`)}{item.ageYears != null ? ` · ${item.ageYears} ${t('pets.years')}` : ''}
                      </Text>
                    </View>
                  </Card>
                </Pressable>
              )}
            />
            <Button title={t('pets.addPet')} onPress={() => router.push('/profil/pet-form')} />
          </>
        )}
      </View>
    </Screen>
  );
}
