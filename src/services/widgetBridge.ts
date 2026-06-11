import { Platform } from 'react-native';

import { getFlightRoute } from '@/src/services/flightRoute';
import type {
  Airport,
  FlightRouteInfo,
  FlightState,
  NearestFlightSnapshot,
} from '@/src/types/flight';
import {
  formatAltitude,
  formatDistance,
  formatSpeed,
} from '@/src/utils/geo';
import {
  displayCallsign,
  lookHint,
  verticalStatus,
} from '@/src/utils/flightInfo';

const APP_GROUP = 'group.com.flightpassby.app';

function airportCode(airport: Airport | null): string {
  if (!airport) return '';
  return airport.iata ?? airport.icao ?? '';
}

async function buildSnapshot(
  flight: FlightState | null,
  metric: boolean,
): Promise<NearestFlightSnapshot | null> {
  if (!flight) {
    return null;
  }

  const vertical = verticalStatus(flight.verticalRate);

  let route: FlightRouteInfo | null = null;
  try {
    route = await getFlightRoute(flight.callsign, flight.icao24);
  } catch {
    route = null;
  }

  const originCode = airportCode(route?.origin ?? null);
  const destinationCode = airportCode(route?.destination ?? null);
  const hasRoute = Boolean(originCode && destinationCode);
  const aircraftModel = [route?.aircraftManufacturer, route?.aircraftModel]
    .filter(Boolean)
    .join(' ');

  return {
    icao24: flight.icao24,
    callsign: displayCallsign(flight),
    originCountry: flight.originCountry || 'Unknown origin',
    altitude: formatAltitude(flight.baroAltitude ?? flight.geoAltitude, metric),
    distance: formatDistance(flight.distanceKm, metric),
    velocity: formatSpeed(flight.velocity, metric),
    heading: flight.trueTrack != null ? `${Math.round(flight.trueTrack)}°` : '—',
    lookHint: lookHint(flight),
    verticalStatus: `${vertical.symbol} ${vertical.label}`,
    airline: route?.airlineName ?? '',
    routeText: hasRoute ? `${originCode} → ${destinationCode}` : '',
    originCode,
    destinationCode,
    aircraftModel,
    hasRoute,
    updatedAt: new Date().toISOString(),
    updatedLabel: 'Updated just now',
  };
}

async function updateIosWidget(snapshot: NearestFlightSnapshot | null): Promise<void> {
  try {
    const { ExtensionStorage } = await import('@bacons/apple-targets');
    const storage = new ExtensionStorage(APP_GROUP);

    if (!snapshot) {
      storage.remove('nearestFlight');
    } else {
      storage.set('nearestFlight', JSON.stringify(snapshot));
    }

    ExtensionStorage.reloadWidget('FlightWidget');
  } catch {
    // iOS widget target may not be built yet in dev.
  }
}

async function updateAndroidWidget(snapshot: NearestFlightSnapshot | null): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  try {
    const { refreshAndroidFlightWidget } = await import(
      '@/src/widgets/androidWidgetUpdate'
    );
    await refreshAndroidFlightWidget(snapshot);
  } catch {
    // Android widget may not be registered yet in dev.
  }
}

export async function updateWidgets(
  flight: FlightState | null,
  metric: boolean,
): Promise<void> {
  const snapshot = await buildSnapshot(flight, metric);

  await Promise.all([
    updateIosWidget(snapshot),
    updateAndroidWidget(snapshot),
  ]);
}
