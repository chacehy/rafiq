import { Text, SectionList, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card, EmptyState } from '../../../src/components/ui';
import { colors, spacing } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useDB } from '../../../src/store/db';
import { useCurrentUser } from '../../../src/repo/users';
import type { Booking } from '../../../src/types';

const STATUS_COLOR: Record<Booking['status'], string> = {
  requested: colors.accent, accepted: colors.success, declined: colors.danger,
  completed: colors.textDim, cancelled: colors.textDim,
};

export default function Reservations() {
  const router = useRouter();
  const user = useCurrentUser();
  const bookings = useDB((s) => s.bookings);
  const listings = useDB((s) => s.listings);
  const users = useDB((s) => s.users);

  const myListingIds = new Set(listings.filter((l) => l.userId === user?.id).map((l) => l.id));
  const asOwner = bookings.filter((b) => b.ownerId === user?.id);
  const asGuardian = bookings.filter((b) => myListingIds.has(b.listingId));
  const sections = [
    ...(asOwner.length ? [{ title: t('booking.asOwner'), data: asOwner }] : []),
    ...(asGuardian.length ? [{ title: t('booking.asGuardian'), data: asGuardian }] : []),
  ];

  if (sections.length === 0) {
    return <Screen><EmptyState title={t('booking.empty')} subtitle={t('booking.emptySub')} /></Screen>;
  }

  return (
    <Screen>
      <SectionList
        contentContainerStyle={{ padding: spacing.md }}
        sections={sections}
        keyExtractor={(b) => b.id}
        renderSectionHeader={({ section }) => (
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700', marginVertical: spacing.sm }}>{section.title}</Text>
        )}
        renderItem={({ item }) => {
          const listing = listings.find((l) => l.id === item.listingId);
          const owner = users.find((u) => u.id === item.ownerId);
          return (
            <Pressable onPress={() => router.push(`/reservations/${item.id}`)}>
              <Card>
                <Text style={{ color: colors.text, fontWeight: '600' }}>{listing?.title}</Text>
                <Text style={{ color: colors.textDim, fontSize: 13 }}>{owner?.name} · {item.startDate} → {item.endDate}</Text>
                <Text style={{ color: STATUS_COLOR[item.status], fontSize: 13, marginTop: spacing.xs }}>{t(`booking.status.${item.status}`)}</Text>
              </Card>
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}
