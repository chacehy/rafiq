const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDate(s: string): boolean {
  return DATE_RE.test(s);
}

export function isRange(start: string, end: string): boolean {
  return isDate(start) && isDate(end) && start < end;
}
