import type { FlightState, GeoLocation } from '@/src/types/flight';
import { boundingBoxFromLocation } from '@/src/utils/geo';
import {
  getStatesInBoundingBox,
  type OpenSkyFetchMeta,
} from '@/src/services/opensky';

const announcedFlights = new Map<string, number>();
const ANNOUNCE_COOLDOWN_MS = 5 * 60 * 1000;

export function clearAnnouncementHistory(): void {
  announcedFlights.clear();
}

export function shouldAnnounceFlight(icao24: string): boolean {
  const lastAnnounced = announcedFlights.get(icao24);
  if (!lastAnnounced) {
    return true;
  }
  return Date.now() - lastAnnounced > ANNOUNCE_COOLDOWN_MS;
}

export function markFlightAnnounced(icao24: string): void {
  announcedFlights.set(icao24, Date.now());
}

export function selectNearestFlight(
  flights: FlightState[],
  radiusKm: number,
): FlightState | null {
  const eligible = flights.filter(
    (flight) => !flight.onGround && flight.distanceKm <= radiusKm,
  );

  if (eligible.length === 0) {
    return null;
  }

  return eligible.reduce((nearest, current) =>
    current.distanceKm < nearest.distanceKm ? current : nearest,
  );
}

export function selectPassingFlight(
  flights: FlightState[],
  radiusKm: number,
): FlightState | null {
  const eligible = flights.filter(
    (flight) =>
      !flight.onGround &&
      flight.distanceKm <= radiusKm &&
      flight.velocity != null &&
      flight.velocity > 30,
  );

  if (eligible.length === 0) {
    return null;
  }

  const scored = eligible.map((flight) => {
    const approachScore =
      (flight.verticalRate ?? 0) > 0 ? 0.8 : 1;
    const proximityScore = 1 / Math.max(flight.distanceKm, 0.1);
    const speedScore = (flight.velocity ?? 0) / 300;
    return {
      flight,
      score: proximityScore * speedScore * approachScore,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.flight ?? null;
}

export async function fetchNearbyFlights(
  location: GeoLocation,
  radiusKm: number,
): Promise<{ flights: FlightState[]; meta: OpenSkyFetchMeta }> {
  // Query a slightly larger box than the radar radius so high-altitude
  // flights near the edge are still picked up. We deliberately do NOT
  // filter by radius here; callers decide what is "in range".
  const bbox = boundingBoxFromLocation(location, radiusKm * 1.2);
  const { flights, meta } = await getStatesInBoundingBox(bbox, location);
  return {
    flights: flights
      .filter((flight) => !flight.onGround)
      .sort((a, b) => a.distanceKm - b.distanceKm),
    meta,
  };
}
