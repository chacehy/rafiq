import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import type { LatLng } from '../repo/geo';

export function useUserLocation(): { coords: LatLng | null; granted: boolean } {
  const [state, setState] = useState<{ coords: LatLng | null; granted: boolean }>({ coords: null, granted: false });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted' || cancelled) return;
        const pos = await Location.getCurrentPositionAsync({});
        if (!cancelled) {
          setState({ coords: { latitude: pos.coords.latitude, longitude: pos.coords.longitude }, granted: true });
        }
      } catch { /* stay ungranted; screens fall back to ALGIERS_CENTER */ }
    })();
    return () => { cancelled = true; };
  }, []);

  return state;
}
