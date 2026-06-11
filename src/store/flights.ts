import { create } from 'zustand';

import type { AppSettings, FlightState, GeoLocation } from '@/src/types/flight';

export interface OpenSkyStatus {
  authenticated: boolean;
  credentialsConfigured: boolean;
  creditsRemaining: number | null;
}

export const DEFAULT_OPENSKY_STATUS: OpenSkyStatus = {
  authenticated: false,
  credentialsConfigured: false,
  creditsRemaining: null,
};
import { DEFAULT_SETTINGS } from '@/src/types/flight';

interface FlightStore {
  location: GeoLocation | null;
  nearbyFlights: FlightState[];
  fetchedCount: number;
  nearestFlight: FlightState | null;
  activeFlight: FlightState | null;
  selectedIcao: string | null;
  isPolling: boolean;
  isLoading: boolean;
  error: string | null;
  lastUpdated: number | null;
  rateLimitRetryAt: number | null;
  openSkyStatus: OpenSkyStatus;
  showFlyBy: boolean;
  settings: AppSettings;
  setLocation: (location: GeoLocation | null) => void;
  setNearbyFlights: (flights: FlightState[]) => void;
  setFetchedCount: (count: number) => void;
  setNearestFlight: (flight: FlightState | null) => void;
  setActiveFlight: (flight: FlightState | null) => void;
  setSelectedIcao: (icao: string | null) => void;
  setPolling: (isPolling: boolean) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setLastUpdated: (timestamp: number | null) => void;
  setRateLimitRetryAt: (timestamp: number | null) => void;
  setOpenSkyStatus: (status: Partial<OpenSkyStatus>) => void;
  setShowFlyBy: (show: boolean) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  getFlightByIcao: (icao24: string) => FlightState | undefined;
}

export const useFlightStore = create<FlightStore>((set, get) => ({
  location: null,
  nearbyFlights: [],
  fetchedCount: 0,
  nearestFlight: null,
  activeFlight: null,
  selectedIcao: null,
  isPolling: false,
  isLoading: false,
  error: null,
  lastUpdated: null,
  rateLimitRetryAt: null,
  openSkyStatus: { ...DEFAULT_OPENSKY_STATUS },
  showFlyBy: false,
  settings: { ...DEFAULT_SETTINGS },
  setLocation: (location) => set({ location }),
  setNearbyFlights: (flights) => set({ nearbyFlights: flights }),
  setFetchedCount: (count) => set({ fetchedCount: count }),
  setNearestFlight: (flight) => set({ nearestFlight: flight }),
  setActiveFlight: (flight) => set({ activeFlight: flight }),
  setSelectedIcao: (icao) => set({ selectedIcao: icao }),
  setPolling: (isPolling) => set({ isPolling }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setLastUpdated: (timestamp) => set({ lastUpdated: timestamp }),
  setRateLimitRetryAt: (timestamp) => set({ rateLimitRetryAt: timestamp }),
  setOpenSkyStatus: (status) =>
    set((state) => ({
      openSkyStatus: {
        ...DEFAULT_OPENSKY_STATUS,
        ...state.openSkyStatus,
        ...status,
      },
    })),
  setShowFlyBy: (show) => set({ showFlyBy: show }),
  updateSettings: (partial) =>
    set((state) => ({
      settings: { ...state.settings, ...partial },
    })),
  getFlightByIcao: (icao24) => {
    const { nearbyFlights, nearestFlight, activeFlight } = get();
    return (
      nearbyFlights.find((f) => f.icao24 === icao24) ??
      (nearestFlight?.icao24 === icao24 ? nearestFlight : undefined) ??
      (activeFlight?.icao24 === icao24 ? activeFlight : undefined)
    );
  },
}));
