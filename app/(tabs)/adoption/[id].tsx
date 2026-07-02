import { View, Text, ScrollView, Image } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen, Button, EmptyState, Avatar } from '../../../src/components/ui';
import { colors, spacing, radius } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useDB } from '../../../src/store/db';
import { useCurrentUser } from '../../../src/repo/users';
import { setAdoptionStatus } from '../../../src/repo/adoptions';

export default function AdoptionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useCurrentUser();
  const listing = useDB((s) => s.adoptions.find((a) => a.id === id));
  const poster = useDB((s) => s.users.find((u) => u.id === listing?.posterId));

  if (!listing) return <Screen><EmptyState title={t('adoption.emptyAdoptions')} /></Screen>;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        {listing.photoUri ? <Image source={{ uri: listing.photoUri }} style={{ width: '100%', height: 220, borderRadius: radius.md, marginBottom: spacing.md }} /> : null}
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: '700' }}>{listing.petName}</Text>
        <Text style={{ color: colors.textDim, marginVertical: spacing.xs }}>
          {t(`species.${listing.species}`)}{listing.ageYears != null ? ` · ${listing.ageYears} ${t('pets.years')}` : ''} · {listing.city}
        </Text>
        <Text style={{ color: listing.status === 'available' ? colors.success : colors.textDim, marginBottom: spacing.md }}>
          {t(`adoption.${listing.status}`)}
        </Text>
        <Text style={{ color: colors.text, lineHeight: 22 }}>{listing.story}</Text>
        {poster && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg }}>
            <Avatar name={poster.name} color={poster.avatarColor} size={32} />
            <Text style={{ color: colors.textDim }}>{t('adoption.postedBy')} {poster.name}</Text>
          </View>
        )}
        {user?.id === listing.posterId && listing.status === 'available' && (
          <View style={{ marginTop: spacing.lg }}>
            <Button title={t('adoption.markAdopted')} onPress={() => setAdoptionStatus(listing.id, 'adopted')} />
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
