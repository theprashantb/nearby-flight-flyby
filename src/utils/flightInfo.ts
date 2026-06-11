import type { FlightState } from '@/src/types/flight';
import { toDegrees } from '@/src/utils/geo';

const COMPASS_POINTS = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW',
];

export function compassPoint(bearing: number): string {
  const index = Math.round(((bearing % 360) / 22.5)) % 16;
  return COMPASS_POINTS[index];
}

export function compassPointLong(bearing: number): string {
  const map: Record<string, string> = {
    N: 'North',
    NNE: 'North-northeast',
    NE: 'Northeast',
    ENE: 'East-northeast',
    E: 'East',
    ESE: 'East-southeast',
    SE: 'Southeast',
    SSE: 'South-southeast',
    S: 'South',
    SSW: 'South-southwest',
    SW: 'Southwest',
    WSW: 'West-southwest',
    W: 'West',
    WNW: 'West-northwest',
    NW: 'Northwest',
    NNW: 'North-northwest',
  };
  return map[compassPoint(bearing)] ?? compassPoint(bearing);
}

export function elevationAngle(
  altitudeMeters: number | null,
  groundDistanceKm: number,
): number | null {
  if (altitudeMeters == null || altitudeMeters <= 0) {
    return null;
  }
  const groundMeters = Math.max(groundDistanceKm * 1000, 1);
  return toDegrees(Math.atan2(altitudeMeters, groundMeters));
}

export function elevationLabel(angle: number | null): string {
  if (angle == null) {
    return 'near the horizon';
  }
  if (angle >= 75) return 'almost straight up';
  if (angle >= 45) return 'high overhead';
  if (angle >= 20) return 'mid-sky';
  return 'low on the horizon';
}

export function lookHint(flight: FlightState): string {
  const direction = compassPoint(flight.bearing);
  const angle = elevationAngle(
    flight.baroAltitude ?? flight.geoAltitude,
    flight.distanceKm,
  );
  return `Look ${direction}, ${elevationLabel(angle)}`;
}

export function verticalStatus(verticalRate: number | null): {
  label: string;
  symbol: string;
} {
  if (verticalRate == null || Math.abs(verticalRate) < 0.5) {
    return { label: 'Level flight', symbol: '→' };
  }
  if (verticalRate > 0) {
    return { label: 'Climbing', symbol: '↑' };
  }
  return { label: 'Descending', symbol: '↓' };
}

export function flightPhase(flight: FlightState): string {
  const altitude = flight.baroAltitude ?? flight.geoAltitude ?? 0;
  const rate = flight.verticalRate ?? 0;

  if (altitude < 1500) {
    return rate < -0.5 ? 'On approach' : 'Departing';
  }
  if (altitude > 9000 && Math.abs(rate) < 1.5) {
    return 'Cruising';
  }
  if (rate > 1.5) return 'Climbing';
  if (rate < -1.5) return 'Descending';
  return 'En route';
}

export function formatVerticalRate(
  mps: number | null,
  metric: boolean,
): string {
  if (mps == null || Math.abs(mps) < 0.5) {
    return metric ? '0 m/s' : '0 ft/min';
  }
  if (metric) {
    return `${mps > 0 ? '+' : ''}${mps.toFixed(1)} m/s`;
  }
  const ftPerMin = mps * 196.85;
  return `${ftPerMin > 0 ? '+' : ''}${Math.round(ftPerMin).toLocaleString()} ft/min`;
}

export function relativeTimeLabel(timestamp: number | null): string {
  if (!timestamp) return 'No data yet';
  const seconds = Math.round((Date.now() - timestamp) / 1000);
  if (seconds < 5) return 'Just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  return `${minutes}m ago`;
}

export function displayCallsign(flight: FlightState): string {
  return flight.callsign ?? flight.icao24.toUpperCase();
}

export function flightLookupUrl(flight: FlightState): string {
  const callsign = (flight.callsign ?? '').trim();
  if (callsign) {
    return `https://www.flightradar24.com/${encodeURIComponent(callsign)}`;
  }
  return `https://www.flightradar24.com/data/aircraft/${encodeURIComponent(
    flight.icao24,
  )}`;
}
