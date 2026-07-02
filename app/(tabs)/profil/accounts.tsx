import { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card, Button, TextField, Field, Chip, Avatar } from '../../../src/components/ui';
import { colors, spacing } from '../../../src/theme';
import { t } from '../../../src/i18n';
import { useDB } from '../../../src/store/db';
import { createUser, switchUser, roleLabel } from '../../../src/repo/users';
import type { Role } from '../../../src/types';

const ROLES: Role[] = ['owner', 'guardian', 'shelter'];

export default function Accounts() {
  const router = useRouter();
  const users = useDB((s) => s.users);
  const currentUserId = useDB((s) => s.currentUserId);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [role, setRole] = useState<Role>('owner');

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: spacing.md }}>{t('profil.accounts')}</Text>
        {users.map((u) => (
          <Pressable key={u.id} onPress={() => { switchUser(u.id); router.back(); }}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Avatar name={u.name} color={u.avatarColor} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '600' }}>{u.name}</Text>
                <Text style={{ color: colors.textDim, fontSize: 13 }}>{roleLabel(u.role)} · {u.city}</Text>
              </View>
              {u.id === currentUserId && <Text style={{ color: colors.accent, fontSize: 12 }}>{t('profil.current')}</Text>}
            </Card>
          </Pressable>
        ))}
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginVertical: spacing.md }}>{t('profil.createAccount')}</Text>
        <Field label={t('profil.name')}><TextField value={name} onChangeText={setName} /></Field>
        <Field label={t('profil.city')}><TextField value={city} onChangeText={setCity} /></Field>
        <Field label={t('profil.role')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {ROLES.map((r) => <Chip key={r} label={roleLabel(r)} selected={role === r} onPress={() => setRole(r)} />)}
          </View>
        </Field>
        <Button
          title={t('profil.createAccount')}
          disabled={!name.trim() || !city.trim()}
          onPress={() => {
            const u = createUser({ name: name.trim(), role, city: city.trim() });
            switchUser(u.id);
            setName(''); setCity('');
            router.back();
          }}
        />
      </ScrollView>
    </Screen>
  );
}
