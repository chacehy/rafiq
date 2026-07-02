import { useDB } from '../store/db';
import { newId, nowISO } from './ids';
import type { StrayReport, StrayStatus } from '../types';

export function reportStray(input: {
  reporterId: string; photoUri?: string; locationText: string; condition: string; description?: string;
}): StrayReport {
  if (!input.locationText.trim()) throw new Error('missing_location');
  if (!input.condition.trim()) throw new Error('missing_condition');
  const report: StrayReport = {
    id: newId(), createdAt: nowISO(), status: 'open',
    ...input, locationText: input.locationText.trim(), condition: input.condition.trim(),
  };
  useDB.setState((s) => ({ strays: [...s.strays, report] }));
  return report;
}

export function setStrayStatus(id: string, status: StrayStatus): StrayReport {
  const r = useDB.getState().strays.find((x) => x.id === id);
  if (!r) throw new Error('stray_not_found');
  const next = { ...r, status };
  useDB.setState((s) => ({ strays: s.strays.map((x) => (x.id === id ? next : x)) }));
  return next;
}

export function listStrays(): StrayReport[] {
  return [...useDB.getState().strays].reverse();
}
