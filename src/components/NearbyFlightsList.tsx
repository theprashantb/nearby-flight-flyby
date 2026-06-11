import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { FlightState } from '@/src/types/flight';
import { formatAltitude, formatDistance } from '@/src/utils/geo';

interface NearbyFlightsListProps {
  flights: FlightState[];
  metric: boolean;
  onSelect: (flight: FlightState) => void;
}

export function NearbyFlightsList({
  flights,
  metric,
  onSelect,
}: NearbyFlightsListProps) {
  if (flights.length === 0) {
    return null;
  }

  const visible = flights.slice(0, 4);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nearby</Text>
      {visible.map((flight) => (
        <Pressable
          key={flight.icao24}
          style={styles.row}
          onPress={() => onSelect(flight)}
        >
          <Text style={styles.callsign}>
            {flight.callsign ?? flight.icao24.toUpperCase()}
          </Text>
          <Text style={styles.meta}>
            {formatAltitude(flight.baroAltitude ?? flight.geoAltitude, metric)} ·{' '}
            {formatDistance(flight.distanceKm, metric)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    gap: 8,
  },
  title: {
    color: '#64748B',
    fontSize: 12,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  row: {
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.1)',
  },
  callsign: {
    color: '#E2E8F0',
    fontSize: 15,
    fontWeight: '500',
  },
  meta: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
});
