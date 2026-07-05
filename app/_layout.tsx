import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../src/theme';
import { useDB } from '../src/store/db';
import { seedIfNeeded } from '../src/seed/seed';

export default function RootLayout() {
  const [ready, setReady] = useState(useDB.persist.hasHydrated());
  useEffect(() => {
    // hydration may complete between first render and this effect — re-check before subscribing
    if (useDB.persist.hasHydrated()) {
      setReady(true);
      return;
    }
    const unsub = useDB.persist.onFinishHydration(() => setReady(true));
    return unsub;
  }, []);
  useEffect(() => { if (ready) seedIfNeeded(); }, [ready]);
  if (!ready) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
