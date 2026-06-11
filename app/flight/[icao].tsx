import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, Share, StyleSheet, View } from 'react-native';

import { FlightCard } from '@/src/components/FlightCard';
import { LookCompass } from '@/src/components/LookCompass';
import { AppBar, Button, Card, Text } from '@/src/components/m3';
import { RouteCard } from '@/src/components/RouteCard';
import { useFlightRoute } from '@/src/hooks/useFlightRoute';
import { useFlightStore } from '@/src/store/flights';
import { M3Colors, M3Spacing } from '@/src/theme/m3';
import type { FlightState } from '@/src/types/flight';
import {
  displayCallsign,
  flightLookupUrl,
  lookHint,
  relativeTimeLabel,
} from '@/src/utils/flightInfo';
import { formatAltitude, formatDistance, formatSpeed } from '@/src/utils/geo';

export default function FlightDetailScreen() {
  const router = useRouter();
  const { icao } = useLocalSearchParams<{ icao: string }>();
  const getFlightByIcao = useFlightStore((s) => s.getFlightByIcao);
  const nearbyFlights = useFlightStore((s) => s.nearbyFlights);
  const lastUpdated = useFlightStore((s) => s.lastUpdated);
  const metric = useFlightStore((s) => s.settings.useMetric);

  const [, forceTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => forceTick((n) => n + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const flight: FlightState | undefined = icao
    ? getFlightByIcao(icao)
    : undefined;

  const { route, loading: routeLoading } = useFlightRoute(
    flight?.callsign ?? null,
    icao,
  );

  const handleLookup = () => {
    if (flight) {
      void Linking.openURL(flightLookupUrl(flight));
    }
  };

  const handleShare = () => {
    if (!flight) return;
    const routeLine =
      route?.origin && route?.destination
        ? `Route: ${route.origin.iata ?? route.origin.icao ?? '?'} → ${
            route.destination.iata ?? route.destination.icao ?? '?'
          }`
        : null;
    const aircraftLine = route?.aircraftModel
      ? `Aircraft: ${[route.aircraftManufacturer, route.aircraftModel]
          .filter(Boolean)
          .join(' ')}`
      : null;

    const message = [
      `${displayCallsign(flight)} overhead`,
      route?.airlineName,
      routeLine,
      aircraftLine,
      lookHint(flight),
      `Altitude: ${formatAltitude(flight.baroAltitude ?? flight.geoAltitude, metric)}`,
      `Distance: ${formatDistance(flight.distanceKm, metric)}`,
      `Speed: ${formatSpeed(flight.velocity, metric)}`,
    ]
      .filter(Boolean)
      .join('\n');
    void Share.share({ message });
  };

  return (
    <View style={styles.container}>
      <AppBar
        title={flight ? displayCallsign(flight) : 'Flight'}
        subtitle={flight ? `Live · updated ${relativeTimeLabel(lastUpdated)}` : undefined}
        onBack={() => router.back()}
      />

      {flight ? (
        <ScrollView contentContainerStyle={styles.content}>
          <LookCompass
            bearing={flight.bearing}
            heading={flight.trueTrack}
            size={210}
          />

          <RouteCard route={route} loading={routeLoading} />

          <FlightCard flight={flight} metric={metric} />

          <View style={styles.actions}>
            <Button
              label="Look up flight"
              icon="search"
              onPress={handleLookup}
              style={styles.actionFlex}
            />
            <Button
              label="Share"
              icon="share"
              variant="tonal"
              onPress={handleShare}
              style={styles.actionFlex}
            />
          </View>

          <Card variant="filled" style={styles.coords}>
            <View style={styles.coordRow}>
              <Text variant="labelMedium" color="onSurfaceVariant">
                POSITION
              </Text>
              <Text variant="titleSmall" color="onSurface">
                {flight.latitude?.toFixed(4)}, {flight.longitude?.toFixed(4)}
              </Text>
            </View>
            <View style={styles.coordRow}>
              <Text variant="labelMedium" color="onSurfaceVariant">
                ICAO24
              </Text>
              <Text variant="titleSmall" color="onSurface">
                {flight.icao24.toUpperCase()}
              </Text>
            </View>
          </Card>
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <Text variant="titleLarge" color="onSurface" style={styles.emptyCenter}>
            Flight no longer in range
          </Text>
          <Text
            variant="bodyMedium"
            color="onSurfaceVariant"
            style={styles.emptyCenter}
          >
            This aircraft has left the detection area
            {nearbyFlights.length > 0
              ? '. Tap another flight from the sky view.'
              : '. Scanning for new aircraft…'}
          </Text>
          <Button label="Back to sky" onPress={() => router.back()} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: M3Colors.background,
  },
  content: {
    padding: M3Spacing.lg,
    gap: M3Spacing.lg,
    paddingBottom: 48,
  },
  actions: {
    flexDirection: 'row',
    gap: M3Spacing.md,
  },
  actionFlex: {
    flex: 1,
  },
  coords: {
    padding: M3Spacing.lg,
    gap: M3Spacing.md,
  },
  coordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: M3Spacing.md,
    padding: M3Spacing.xl,
  },
  emptyCenter: {
    textAlign: 'center',
  },
});
