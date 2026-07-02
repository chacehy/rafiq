import { fr } from './fr';

export function t(path: string): string {
  const v = path.split('.').reduce<unknown>(
    (o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined),
    fr
  );
  return typeof v === 'string' ? v : path;
}
