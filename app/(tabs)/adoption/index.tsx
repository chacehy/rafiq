import { useState } from 'react';
import { View, Text, FlatList, Image, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card, Chip, Button, EmptyState } from '../../../src/components/ui';
import { colors, spacing, radius } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useShallow } from 'zustand/react/shallow';
import { useDB } from '../../../src/store/db';
import { useCurrentUser } from '../../../src/repo/users';
import { setStrayStatus } from '../../../src/repo/strays';

export default function AdoptionFeed() {
  const router = useRouter();
  const user = useCurrentUser();
  const [tab, setTab] = useState<'adoptions' | 'strays'>('adoptions');
  // useShallow: allocating selectors must not return a fresh reference per snapshot (zustand v5)
  const adoptions = useDB(useShallow((s) => [...s.adoptions].reverse()));
  const strays = useDB(useShallow((s) => [...s.strays].reverse()));
  const users = useDB((s) => s.users);
  const canPost = user && (user.role === 'owner' || user.role === 'shelter');

  return (
    <Screen>
      <View style={{ padding: spacing.md, flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: spacing.md }}>{t('adoption.title')}</Text>
        <View style={{ flexDirection: 'row', marginBottom: spacing.sm }}>
          <Chip label={t('adoption.tabAdoptions')} selected={tab === 'adoptions'} onPress={() => setTab('adoptions')} />
          <Chip label={t('adoption.tabStrays')} selected={tab === 'strays'} onPress={() => setTab('strays')} />
        </View>

        {tab === 'adoptions' ? (
          adoptions.length === 0 ? (
            <EmptyState title={t('adoption.emptyAdoptions')} subtitle={t('adoption.emptyAdoptionsSub')} />
          ) : (
            <FlatList
              data={adoptions}
              keyExtractor={(a) => a.id}
              renderItem={({ item }) => (
                <Pressable onPress={() => router.push(`/adoption/${item.id}`)}>
                  <Card style={item.status === 'adopted' ? { opacity: 0.5 } : undefined}>
                    {item.photoUri ? <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: 160, borderRadius: radius.sm, marginBottom: spacing.sm }} /> : null}
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{item.petName}</Text>
                    <Text style={{ color: colors.textDim, fontSize: 13 }}>
                      {t(`species.${item.species}`)}{item.ageYears != null ? ` · ${item.ageYears} ${t('pets.years')}` : ''} · {item.city}
                    </Text>
                    <Text style={{ color: item.status === 'available' ? colors.success : colors.textDim, fontSize: 13, marginTop: spacing.xs }}>
                      {t(`adoption.${item.status}`)}
                    </Text>
                  </Card>
                </Pressable>
              )}
            />
          )
        ) : strays.length === 0 ? (
          <EmptyState title={t('adoption.emptyStrays')} subtitle={t('adoption.emptyStraysSub')} />
        ) : (
          <FlatList
            data={strays}
            keyExtractor={(r) => r.id}
            renderItem={({ item }) => (
              <Card style={item.status === 'taken_care_of' ? { opacity: 0.5 } : undefined}>
                {item.photoUri ? <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: 160, borderRadius: radius.sm, marginBottom: spacing.sm }} /> : null}
                <Text style={{ color: colors.text, fontWeight: '600' }}>{item.locationText}</Text>
                <Text style={{ color: colors.danger, fontSize: 13 }}>{t(`stray.conditions.${item.condition}`)}</Text>
                {item.description ? <Text style={{ color: colors.textDim, fontSize: 13, marginTop: spacing.xs }}>{item.description}</Text> : null}
                <Text style={{ color: colors.textDim, fontSize: 12, marginTop: spacing.xs }}>
                  {users.find((u) => u.id === item.reporterId)?.name} · {item.status === 'open' ? t('stray.open') : t('stray.takenCareOf')}
                </Text>
                {user?.role === 'shelter' && item.status === 'open' && (
                  <View style={{ marginTop: spacing.sm }}>
                    <Button title={t('stray.markTaken')} variant="ghost" onPress={() => setStrayStatus(item.id, 'taken_care_of')} />
                  </View>
                )}
              </Card>
            )}
          />
        )}
        {tab === 'adoptions' && canPost && (
          <Button title={t('adoption.post')} onPress={() => router.push('/adoption/new')} />
        )}
      </View>
    </Screen>
  );
}
