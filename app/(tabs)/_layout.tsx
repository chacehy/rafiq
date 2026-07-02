import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { ColorValue } from 'react-native';
import { colors } from '../../src/theme';
import { t } from '../../src/i18n';

const icon = (name: keyof typeof Ionicons.glyphMap) =>
  ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} color={color as string} size={size} />;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textDim,
      }}
    >
      <Tabs.Screen name="explorer" options={{ title: t('tabs.explorer'), tabBarIcon: icon('search-outline') }} />
      <Tabs.Screen name="adoption" options={{ title: t('tabs.adoption'), tabBarIcon: icon('heart-outline') }} />
      <Tabs.Screen name="signaler" options={{ title: t('tabs.signaler'), tabBarIcon: icon('megaphone-outline') }} />
      <Tabs.Screen name="reservations" options={{ title: t('tabs.reservations'), tabBarIcon: icon('calendar-outline') }} />
      <Tabs.Screen name="profil" options={{ title: t('tabs.profil'), tabBarIcon: icon('person-outline') }} />
    </Tabs>
  );
}
