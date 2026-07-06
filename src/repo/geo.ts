export interface LatLng { latitude: number; longitude: number; }

export const ALGIERS_CENTER: LatLng = { latitude: 36.7538, longitude: 3.0588 };

const R = 6371; // earth radius, km
const rad = (deg: number) => (deg * Math.PI) / 180;

export function distanceKm(a: LatLng, b: LatLng): number {
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatKm(km: number): string {
  return `${km.toFixed(1).replace('.', ',')} km`;
}
