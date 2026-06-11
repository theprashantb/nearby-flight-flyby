import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Card, Icon, Text } from '@/src/components/m3';
import { M3Colors } from '@/src/theme/m3';
import type { Airport, FlightRouteInfo } from '@/src/types/flight';

interface RouteCardProps {
  route: FlightRouteInfo | null;
  loading: boolean;
}

function airportCode(airport: Airport | null): string {
  if (!airport) return '???';
  return airport.iata ?? airport.icao ?? '???';
}

function airportSub(airport: Airport | null): string {
  if (!airport) return 'Unknown';
  return airport.municipality ?? airport.name ?? airport.country ?? 'Unknown';
}

export function RouteCard({ route, loading }: RouteCardProps) {
  if (loading && !route) {
    return (
      <Card variant="filled" style={styles.card}>
        <View style={styles.loadingRow}>
          <ActivityIndicator color={M3Colors.primary} />
          <Text variant="bodyMedium" color="onSurfaceVariant">
            Looking up route & aircraft…
          </Text>
        </View>
      </Card>
    );
  }

  if (!route) {
    return null;
  }

  const hasRoute = Boolean(route.origin || route.destination);
  const aircraftLine = [route.aircraftManufacturer, route.aircraftModel]
    .filter(Boolean)
    .join(' ');

  return (
    <Card variant="filled" style={styles.card}>
      {route.airlineName ? (
        <Text variant="titleSmall" color="primary">
          {route.airlineName}
        </Text>
      ) : null}

      {hasRoute ? (
        <View style={styles.routeRow}>
          <View style={styles.endpoint}>
            <Text variant="headlineMedium" color="onSurface">
              {airportCode(route.origin)}
            </Text>
            <Text
              variant="bodySmall"
              color="onSurfaceVariant"
              numberOfLines={1}
            >
              {airportSub(route.origin)}
            </Text>
          </View>

          <View style={styles.pathContainer}>
            <View style={styles.line} />
            <Icon name="flight" size={18} color="primary" />
            <View style={styles.line} />
          </View>

          <View style={styles.endpoint}>
            <Text variant="headlineMedium" color="onSurface">
              {airportCode(route.destination)}
            </Text>
            <Text
              variant="bodySmall"
              color="onSurfaceVariant"
              numberOfLines={1}
            >
              {airportSub(route.destination)}
            </Text>
          </View>
        </View>
      ) : (
        <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.noRoute}>
          Route not available for this flight
        </Text>
      )}

      {aircraftLine || route.registration ? (
        <View style={styles.metaRow}>
          {aircraftLine ? (
            <View style={styles.metaItem}>
              <Text variant="labelMedium" color="onSurfaceVariant">
                AIRCRAFT
              </Text>
              <Text variant="titleSmall" color="onSurface">
                {aircraftLine}
              </Text>
            </View>
          ) : null}
          {route.registration ? (
            <View style={styles.metaItem}>
              <Text variant="labelMedium" color="onSurfaceVariant">
                REGISTRATION
              </Text>
              <Text variant="titleSmall" color="onSurface">
                {route.registration}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    gap: 16,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  endpoint: {
    alignItems: 'center',
    width: 96,
    gap: 2,
  },
  pathContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 6,
  },
  line: {
    flex: 1,
    height: 1.5,
    backgroundColor: M3Colors.outlineVariant,
  },
  noRoute: {
    textAlign: 'center',
    paddingVertical: 8,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
  metaItem: {
    gap: 2,
  },
});
