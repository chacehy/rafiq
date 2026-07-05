import { View, Text } from 'react-native';
import { Link } from 'expo-router';
import { Screen, Card, Button, EmptyState, Avatar } from '../../../src/components/ui';
import { colors, spacing } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useCurrentUser, roleLabel } from '../../../src/repo/users';
import { useDB } from '../../../src/store/db';
import { resetAndReseed } from '../../../src/seed/seed';

export default function ProfilHome() {
  const user = useCurrentUser();
  // primitive selectors: counts stay referentially stable across snapshots (zustand v5)
  const myAdoptionsCount = useDB((s) => s.adoptions.filter((a) => a.posterId === user?.id).length);
  const handledStraysCount = useDB((s) => s.strays.filter((x) => x.status === 'taken_care_of').length);
  if (!user) {
    return (
      <Screen>
        <EmptyState
          title={t('profil.noAccount')}
          subtitle={t('profil.createFirst')}
          action={<Link href="/profil/accounts" asChild><Button title={t('profil.createAccount')} onPress={() => {}} /></Link>}
        />
      </Screen>
    );
  }
  return (
    <Screen>
      <View style={{ padding: spacing.md, gap: spacing.sm }}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Avatar name={user.name} color={user.avatarColor} size={56} />
          <View>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>{user.name}</Text>
            <Text style={{ color: colors.textDim }}>{roleLabel(user.role)} · {user.city}</Text>
          </View>
        </Card>
        <Link href="/profil/accounts" asChild>
          <Button title={t('profil.switchAccount')} variant="ghost" onPress={() => {}} />
        </Link>
        {user.role !== 'shelter' && (
          <Link href="/profil/pets" asChild>
            <Button title={t('profil.myPets')} variant="ghost" onPress={() => {}} />
          </Link>
        )}
        {user.role === 'guardian' && (
          <Link href="/profil/listing" asChild>
            <Button title={t('profil.myListing')} variant="ghost" onPress={() => {}} />
          </Link>
        )}
        {user.role === 'shelter' && (
          <Card>
            <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing.xs }}>{t('shelter.myPosts')}</Text>
            <Text style={{ color: colors.textDim }}>{myAdoptionsCount} {t('shelter.postsCount')} · {handledStraysCount} {t('shelter.straysHandled')}</Text>
          </Card>
        )}
        {__DEV__ && <Button title={t('dev.reset')} variant="danger" onPress={() => resetAndReseed()} />}
      </View>
    </Screen>
  );
}
