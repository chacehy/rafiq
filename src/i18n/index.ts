import { fr } from './fr';

export function t(path: string): string {
  const v = path.split('.').reduce<unknown>(
    (o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined),
    fr
  );
  if (typeof v === 'string') return v;
  if (__DEV__) console.warn(`[i18n] missing key: ${path}`);
  return path;
}
