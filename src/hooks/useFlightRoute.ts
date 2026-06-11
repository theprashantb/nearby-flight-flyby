import { useEffect, useState } from 'react';

import { getFlightRoute } from '@/src/services/flightRoute';
import type { FlightRouteInfo } from '@/src/types/flight';

interface UseFlightRouteResult {
  route: FlightRouteInfo | null;
  loading: boolean;
}

export function useFlightRoute(
  callsign: string | null,
  icao24: string | undefined,
): UseFlightRouteResult {
  const [route, setRoute] = useState<FlightRouteInfo | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!icao24) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    setLoading(true);
    getFlightRoute(callsign, icao24, controller.signal)
      .then((result) => {
        if (active) {
          setRoute(result);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [callsign, icao24]);

  return { route, loading };
}
