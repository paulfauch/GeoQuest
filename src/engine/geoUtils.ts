import type { Country } from '@/types/country';
import { getZoomLevel, type ViewPort } from './mapProjection';

export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_KM = 6371;

export function haversine(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function getPinThreshold(areaKm2: number): number {
  if (areaKm2 >= 5_000_000) return 1200;
  if (areaKm2 >= 1_000_000) return 800;
  if (areaKm2 >= 100_000) return 500;
  return 400;
}

export function isPinCorrect(
  tap: LatLng,
  country: { lat: number; lng: number; areaKm2: number },
  zoomLevel = 1,
): boolean {
  const distKm = haversine(tap, { lat: country.lat, lng: country.lng });
  const threshold = getPinThreshold(country.areaKm2) / Math.max(1, zoomLevel * 0.65);
  return distKm < threshold;
}

export function findCountryAtTap(
  tap: LatLng,
  candidates: Country[],
  viewport?: ViewPort,
): Country | null {
  const zoomLevel = viewport ? getZoomLevel(viewport) : 1;
  let best: Country | null = null;
  let bestDist = Infinity;

  for (const country of candidates) {
    const dist = haversine(tap, { lat: country.lat, lng: country.lng });
    const threshold = getPinThreshold(country.areaKm2) / Math.max(1, zoomLevel * 0.65);
    if (dist < threshold && dist < bestDist) {
      best = country;
      bestDist = dist;
    }
  }

  return best;
}
