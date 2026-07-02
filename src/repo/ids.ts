export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}
export function nowISO(): string { return new Date().toISOString(); }
export function today(): string { return new Date().toISOString().slice(0, 10); }
