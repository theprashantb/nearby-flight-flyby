export interface GeoLocation {
  latitude: number;
  longitude: number;
}

export interface BoundingBox {
  lamin: number;
  lomin: number;
  lamax: number;
  lomax: number;
}

export interface FlightState {
  icao24: string;
  callsign: string | null;
  originCountry: string;
  longitude: number | null;
  latitude: number | null;
  baroAltitude: number | null;
  geoAltitude: number | null;
  velocity: number | null;
  trueTrack: number | null;
  verticalRate: number | null;
  onGround: boolean;
  distanceKm: number;
  bearing: number;
}

export interface NearestFlightSnapshot {
  icao24: string;
  callsign: string;
  originCountry: string;
  altitude: string;
  distance: string;
  velocity: string;
  heading: string;
  lookHint: string;
  verticalStatus: string;
  airline: string;
  routeText: string;
  originCode: string;
  destinationCode: string;
  aircraftModel: string;
  hasRoute: boolean;
  updatedAt: string;
  updatedLabel: string;
}

export interface Airport {
  name: string;
  iata: string | null;
  icao: string | null;
  municipality: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface FlightRouteInfo {
  airlineName: string | null;
  origin: Airport | null;
  destination: Airport | null;
  aircraftModel: string | null;
  aircraftManufacturer: string | null;
  registration: string | null;
  photoUrl: string | null;
}

export interface AppSettings {
  detectionRadiusKm: number;
  pollIntervalMs: number;
  notificationsEnabled: boolean;
  backgroundDetectionEnabled: boolean;
  useMetric: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  detectionRadiusKm: 50,
  pollIntervalMs: 12000,
  notificationsEnabled: true,
  backgroundDetectionEnabled: false,
  useMetric: true,
};
