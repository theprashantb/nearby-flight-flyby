import type { Airport, FlightRouteInfo } from '@/src/types/flight';

const ADSBDB_BASE = 'https://api.adsbdb.com/v0';
const HEXDB_BASE = 'https://hexdb.io/api/v1';

const routeCache = new Map<string, FlightRouteInfo>();

const EMPTY_ROUTE: FlightRouteInfo = {
  airlineName: null,
  origin: null,
  destination: null,
  aircraftModel: null,
  aircraftManufacturer: null,
  registration: null,
  photoUrl: null,
};

interface AdsbdbAirport {
  name?: string;
  iata_code?: string;
  icao_code?: string;
  municipality?: string;
  country_name?: string;
  latitude?: number;
  longitude?: number;
}

function mapAdsbdbAirport(raw: AdsbdbAirport | undefined): Airport | null {
  if (!raw) return null;
  return {
    name: raw.name ?? 'Unknown airport',
    iata: raw.iata_code ?? null,
    icao: raw.icao_code ?? null,
    municipality: raw.municipality ?? null,
    country: raw.country_name ?? null,
    latitude: raw.latitude ?? null,
    longitude: raw.longitude ?? null,
  };
}

async function fetchJson(url: string, signal?: AbortSignal): Promise<any | null> {
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch {
    return null;
  }
}

async function fetchAdsbdbRoute(
  callsign: string,
  signal?: AbortSignal,
): Promise<Partial<FlightRouteInfo>> {
  const data = await fetchJson(
    `${ADSBDB_BASE}/callsign/${encodeURIComponent(callsign)}`,
    signal,
  );

  const route = data?.response?.flightroute;
  if (!route) {
    return {};
  }

  return {
    airlineName: route.airline?.name ?? null,
    origin: mapAdsbdbAirport(route.origin),
    destination: mapAdsbdbAirport(route.destination),
  };
}

async function fetchAdsbdbAircraft(
  icao24: string,
  signal?: AbortSignal,
): Promise<Partial<FlightRouteInfo>> {
  const data = await fetchJson(
    `${ADSBDB_BASE}/aircraft/${encodeURIComponent(icao24)}`,
    signal,
  );

  const aircraft = data?.response?.aircraft;
  if (!aircraft) {
    return {};
  }

  return {
    aircraftModel: aircraft.type ?? null,
    aircraftManufacturer: aircraft.manufacturer ?? null,
    registration: aircraft.registration ?? null,
    photoUrl: aircraft.url_photo_thumbnail ?? aircraft.url_photo ?? null,
  };
}

async function fetchHexdbFallback(
  callsign: string,
  icao24: string,
  signal?: AbortSignal,
): Promise<Partial<FlightRouteInfo>> {
  const result: Partial<FlightRouteInfo> = {};

  const aircraft = await fetchJson(
    `${HEXDB_BASE}/aircraft/${encodeURIComponent(icao24)}`,
    signal,
  );
  if (aircraft) {
    result.aircraftModel = aircraft.Type ?? aircraft.ICAOTypeCode ?? null;
    result.aircraftManufacturer = aircraft.Manufacturer ?? null;
    result.registration = aircraft.Registration ?? null;
  }

  const route = await fetchJson(
    `${HEXDB_BASE}/route/icao/${encodeURIComponent(callsign)}`,
    signal,
  );
  if (route?.route && typeof route.route === 'string') {
    const parts = route.route.split('-');
    if (parts.length === 2) {
      result.origin = {
        name: parts[0],
        icao: parts[0],
        iata: null,
        municipality: null,
        country: null,
        latitude: null,
        longitude: null,
      };
      result.destination = {
        name: parts[1],
        icao: parts[1],
        iata: null,
        municipality: null,
        country: null,
        latitude: null,
        longitude: null,
      };
    }
  }

  return result;
}

export async function getFlightRoute(
  callsign: string | null,
  icao24: string,
  signal?: AbortSignal,
): Promise<FlightRouteInfo> {
  const trimmedCallsign = callsign?.trim() ?? '';
  const cacheKey = `${trimmedCallsign}|${icao24}`;

  const cached = routeCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const [routePart, aircraftPart] = await Promise.all([
    trimmedCallsign
      ? fetchAdsbdbRoute(trimmedCallsign, signal)
      : Promise.resolve({}),
    fetchAdsbdbAircraft(icao24, signal),
  ]);

  let merged: FlightRouteInfo = {
    ...EMPTY_ROUTE,
    ...routePart,
    ...aircraftPart,
  };

  const missingRoute = !merged.origin || !merged.destination;
  const missingAircraft = !merged.aircraftModel;

  if ((missingRoute && trimmedCallsign) || missingAircraft) {
    const fallback = await fetchHexdbFallback(
      trimmedCallsign,
      icao24,
      signal,
    );
    merged = {
      ...merged,
      origin: merged.origin ?? fallback.origin ?? null,
      destination: merged.destination ?? fallback.destination ?? null,
      aircraftModel: merged.aircraftModel ?? fallback.aircraftModel ?? null,
      aircraftManufacturer:
        merged.aircraftManufacturer ?? fallback.aircraftManufacturer ?? null,
      registration: merged.registration ?? fallback.registration ?? null,
    };
  }

  routeCache.set(cacheKey, merged);
  return merged;
}

export function hasRouteData(info: FlightRouteInfo): boolean {
  return Boolean(
    info.airlineName ||
      info.origin ||
      info.destination ||
      info.aircraftModel ||
      info.registration,
  );
}
