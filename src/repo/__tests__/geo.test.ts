import { distanceKm, formatKm, ALGIERS_CENTER } from '../geo';

test('distanceKm: zero for identical points', () => {
  expect(distanceKm(ALGIERS_CENTER, ALGIERS_CENTER)).toBe(0);
});

test('distanceKm: one degree of latitude is ~111.2 km', () => {
  const d = distanceKm({ latitude: 36, longitude: 3 }, { latitude: 37, longitude: 3 });
  expect(d).toBeGreaterThan(110.5);
  expect(d).toBeLessThan(111.8);
});

test('distanceKm is symmetric', () => {
  const a = { latitude: 36.7538, longitude: 3.0588 };
  const b = { latitude: 35.6971, longitude: -0.6308 };
  expect(distanceKm(a, b)).toBeCloseTo(distanceKm(b, a), 10);
});

test('formatKm: French decimal comma, one decimal', () => {
  expect(formatKm(2.34)).toBe('2,3 km');
  expect(formatKm(12)).toBe('12,0 km');
});
