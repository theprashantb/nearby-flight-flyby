import * as Location from 'expo-location';
import { useCallback, useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import {
  fetchNearbyFlights,
  markFlightAnnounced,
  selectNearestFlight,
  selectPassingFlight,
  shouldAnnounceFlight,
} from '@/src/services/detection';
import {
  getLastAuthError,
  hasOpenSkyCredentials,
  OpenSkyRateLimitError,
  restoreOpenSkyStatus,
} from '@/src/services/opensky';
import {
  ensureNotificationPermissions,
  scheduleFlyByNotification,
  setupNotificationChannel,
} from '@/src/services/notifications';
import { updateWidgets } from '@/src/services/widgetBridge';
import { useFlightStore } from '@/src/store/flights';

export function useFlightPolling() {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appState = useRef<AppStateStatus>(AppState.currentState);

  const {
    settings,
    setLocation,
    setNearbyFlights,
    setFetchedCount,
    setNearestFlight,
    setActiveFlight,
    setPolling,
    setLoading,
    setError,
    setLastUpdated,
    setRateLimitRetryAt,
    setOpenSkyStatus,
    setShowFlyBy,
  } = useFlightStore();

  const poll = useCallback(async () => {
    const { rateLimitRetryAt } = useFlightStore.getState();
    if (rateLimitRetryAt && Date.now() < rateLimitRetryAt) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const location = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      setLocation(location);

      const { flights, meta } = await fetchNearbyFlights(
        location,
        settings.detectionRadiusKm,
      );
      const credentialsConfigured = await hasOpenSkyCredentials();
      setOpenSkyStatus({
        authenticated: meta.authenticated,
        credentialsConfigured,
        creditsRemaining: meta.creditsRemaining,
      });
      const inRange = flights.filter(
        (flight) => flight.distanceKm <= settings.detectionRadiusKm,
      );
      const nearest = selectNearestFlight(flights, settings.detectionRadiusKm);
      const passing = selectPassingFlight(flights, settings.detectionRadiusKm);

      setNearbyFlights(inRange);
      setFetchedCount(flights.length);
      setNearestFlight(nearest);
      setLastUpdated(Date.now());
      setRateLimitRetryAt(null);

      await updateWidgets(nearest, settings.useMetric);

      if (passing && shouldAnnounceFlight(passing.icao24)) {
        setActiveFlight(passing);
        setShowFlyBy(true);
        markFlightAnnounced(passing.icao24);

        if (settings.notificationsEnabled) {
          await scheduleFlyByNotification(passing, settings.useMetric);
        }
      }
    } catch (error) {
      if (error instanceof OpenSkyRateLimitError) {
        setRateLimitRetryAt(Date.now() + error.retryAfterSeconds * 1000);
        setError(`Rate limited. Retrying in ${error.retryAfterSeconds}s.`);
      } else if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('Unable to fetch flight data.');
      }

      const authError = getLastAuthError();
      const credentialsConfigured = await hasOpenSkyCredentials();
      if (authError) {
        setOpenSkyStatus({
          credentialsConfigured,
          authenticated: false,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [
    settings.detectionRadiusKm,
    settings.notificationsEnabled,
    settings.useMetric,
    setActiveFlight,
    setError,
    setFetchedCount,
    setLastUpdated,
    setLoading,
    setLocation,
    setNearbyFlights,
    setNearestFlight,
    setOpenSkyStatus,
    setRateLimitRetryAt,
    setShowFlyBy,
  ]);

  const startPolling = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setError('Location permission is required to detect nearby flights.');
      return;
    }

    await ensureNotificationPermissions();
    await setupNotificationChannel();

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    setPolling(true);
    await poll();
    intervalRef.current = setInterval(poll, settings.pollIntervalMs);
  }, [poll, setError, setPolling, settings.pollIntervalMs]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setPolling(false);
  }, [setPolling]);

  useEffect(() => {
    void restoreOpenSkyStatus().then((snapshot) => {
      setOpenSkyStatus(snapshot);
    });
  }, [setOpenSkyStatus]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextState === 'active'
      ) {
        void poll();
      }
      appState.current = nextState;
    });

    return () => subscription.remove();
  }, [poll]);

  useEffect(() => {
    void startPolling();
    return () => stopPolling();
  }, [startPolling, stopPolling]);

  return { poll, startPolling, stopPolling };
}
