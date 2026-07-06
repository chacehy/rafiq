import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { ColorValue } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, useReducedMotion } from 'react-native-reanimated';
import { colors } from '../../src/theme';
import { t } from '../../src/i18n';

function TabIcon({ name, color, size, focused }: { name: keyof typeof Ionicons.glyphMap; color: string; size: number; focused: boolean }) {
  const reduced = useReducedMotion();
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? 1 : withSpring(focused ? 1.12 : 1, { damping: 12, stiffness: 300 }) }],
  }));
  return <Animated.View style={style}><Ionicons name={name} color={color} size={size} /></Animated.View>;
}

const icon = (name: keyof typeof Ionicons.glyphMap) =>
  ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) =>
    <TabIcon name={name} color={color as string} size={size} focused={focused} />;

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
