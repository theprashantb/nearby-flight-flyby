import type { BoundingBox, GeoLocation } from '@/src/types/flight';

const EARTH_RADIUS_KM = 6371;

export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

export function haversineDistanceKm(a: GeoLocation, b: GeoLocation): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function bearingDegrees(from: GeoLocation, to: GeoLocation): number {
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const dLon = toRadians(to.longitude - from.longitude);

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
}

export function boundingBoxFromLocation(
  location: GeoLocation,
  radiusKm: number,
): BoundingBox {
  const latDelta = radiusKm / 111;
  const lonDelta =
    radiusKm / (111 * Math.max(Math.cos(toRadians(location.latitude)), 0.01));

  return {
    lamin: location.latitude - latDelta,
    lamax: location.latitude + latDelta,
    lomin: location.longitude - lonDelta,
    lomax: location.longitude + lonDelta,
  };
}

export function formatDistance(km: number, metric: boolean): string {
  if (metric) {
    return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
  }
  const miles = km * 0.621371;
  return miles < 0.1 ? `${Math.round(miles * 5280)} ft` : `${miles.toFixed(1)} mi`;
}

export function formatAltitude(meters: number | null, metric: boolean): string {
  if (meters == null) return '—';
  if (metric) {
    return `${Math.round(meters)} m`;
  }
  return `${Math.round(meters * 3.28084).toLocaleString()} ft`;
}

export function formatSpeed(mps: number | null, metric: boolean): string {
  if (mps == null) return '—';
  if (metric) {
    return `${Math.round(mps * 3.6)} km/h`;
  }
  return `${Math.round(mps * 2.23694)} mph`;
}
