import { useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { M3Colors } from '@/src/theme/m3';
import { SkyScene } from '@/src/components/SkyScene';
import { useFlightPolling } from '@/src/hooks/useFlightPolling';
import { addNotificationResponseListener } from '@/src/services/notifications';
import { DEFAULT_OPENSKY_STATUS, useFlightStore } from '@/src/store/flights';
import type { FlightState } from '@/src/types/flight';

export default function SkyScreen() {
  const router = useRouter();
  const { poll } = useFlightPolling();

  const {
    nearestFlight,
    nearbyFlights,
    fetchedCount,
    activeFlight,
    showFlyBy,
    isLoading,
    error,
    lastUpdated,
    rateLimitRetryAt,
    settings,
    setShowFlyBy,
    setSelectedIcao,
    setActiveFlight,
  } = useFlightStore();

  const openSkyStatus = useFlightStore(
    (state) => state.openSkyStatus ?? DEFAULT_OPENSKY_STATUS,
  );

  const handleSelectFlight = useCallback(
    (flight: FlightState) => {
      setSelectedIcao(flight.icao24);
      router.push(`/flight/${flight.icao24}`);
    },
    [router, setSelectedIcao],
  );

  const handleDismissFlyBy = useCallback(() => {
    setShowFlyBy(false);
  }, [setShowFlyBy]);

  const handleOpenSettings = useCallback(() => {
    router.push('/(tabs)/settings');
  }, [router]);

  useEffect(() => {
    const subscription = addNotificationResponseListener((icao24) => {
      setSelectedIcao(icao24);
      const flight = useFlightStore.getState().getFlightByIcao(icao24);
      if (flight) {
        setActiveFlight(flight);
        setShowFlyBy(true);
      }
      router.push(`/flight/${icao24}`);
    });

    return () => subscription.remove();
  }, [router, setActiveFlight, setSelectedIcao, setShowFlyBy]);

  return (
    <View style={styles.container}>
      <SkyScene
        nearestFlight={nearestFlight}
        activeFlight={activeFlight}
        showFlyBy={showFlyBy}
        isLoading={isLoading}
        error={error}
        lastUpdated={lastUpdated}
        metric={settings.useMetric}
        nearbyFlights={nearbyFlights}
        fetchedCount={fetchedCount}
        radiusKm={settings.detectionRadiusKm}
        openSkyStatus={openSkyStatus}
        rateLimitRetryAt={rateLimitRetryAt}
        onRefresh={poll}
        onOpenSettings={handleOpenSettings}
        onDismissFlyBy={handleDismissFlyBy}
        onSelectFlight={handleSelectFlight}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: M3Colors.background,
  },
});
