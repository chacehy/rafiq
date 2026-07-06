import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { buildMapHtml } from './mapHtml';
import { colors } from '../theme';

export interface MapPin {
  id: string; latitude: number; longitude: number;
  photoUri?: string; fallbackChar: string; color: string; priceLabel: string;
}

export interface RafiqMapProps {
  center: { latitude: number; longitude: number };
  zoom?: number;
  userLocation?: { latitude: number; longitude: number } | null;
  pins: MapPin[];
  onPinPress?: (id: string) => void;
}

export function RafiqMap({ center, zoom = 12, userLocation, pins, onPinPress }: RafiqMapProps) {
  const ref = useRef<WebView>(null);
  const [ready, setReady] = useState(false);
  // html is fixed for the component's lifetime; center changes are not re-applied (screens remount per route)
  const [html] = useState(() => buildMapHtml(center, zoom));

  useEffect(() => {
    if (!ready) return;
    const valid = pins.filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
    ref.current?.injectJavaScript(`window.__rafiq.setPins(${JSON.stringify(valid)}); true;`);
  }, [ready, pins]);

  useEffect(() => {
    if (!ready || !userLocation) return;
    ref.current?.injectJavaScript(
      `window.__rafiq.setUser(${userLocation.latitude}, ${userLocation.longitude}); true;`
    );
  }, [ready, userLocation]);

  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(e.nativeEvent.data);
      if (msg.type === 'ready') setReady(true);
      else if (msg.type === 'pinPress') onPinPress?.(msg.id);
    } catch { /* ignore malformed messages */ }
  };

  return (
    <WebView
      ref={ref}
      source={{ html }}
      onMessage={onMessage}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      allowFileAccess
      style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]}
    />
  );
}
