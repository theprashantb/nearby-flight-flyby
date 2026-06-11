import { Pressable, StyleSheet, View } from 'react-native';

import { AircraftIcon } from '@/src/components/AircraftIcon';
import { Card, Icon, IconButton, Text } from '@/src/components/m3';
import { M3Colors, M3Shape } from '@/src/theme/m3';
import type { FlightState } from '@/src/types/flight';
import {
  compassPoint,
  displayCallsign,
  elevationAngle,
  flightPhase,
  formatVerticalRate,
  lookHint,
  verticalStatus,
} from '@/src/utils/flightInfo';
import { formatAltitude, formatDistance, formatSpeed } from '@/src/utils/geo';

interface FlightCardProps {
  flight: FlightState;
  metric: boolean;
  onPress?: () => void;
  onDismiss?: () => void;
  compact?: boolean;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="labelMedium" color="onSurfaceVariant">
        {label.toUpperCase()}
      </Text>
      <Text variant="titleMedium" color="onSurface" style={styles.statValue}>
        {value}
      </Text>
    </View>
  );
}

export function FlightCard({
  flight,
  metric,
  onPress,
  onDismiss,
  compact = false,
}: FlightCardProps) {
  const callsign = displayCallsign(flight);
  const vertical = verticalStatus(flight.verticalRate);
  const phase = flightPhase(flight);
  const angle = elevationAngle(
    flight.baroAltitude ?? flight.geoAltitude,
    flight.distanceKm,
  );
  const headingValue =
    flight.trueTrack != null
      ? `${compassPoint(flight.trueTrack)} ${Math.round(flight.trueTrack)}°`
      : '—';

  return (
    <Pressable onPress={onPress} disabled={!onPress}>
      <Card variant="elevated" level="level3" style={styles.card}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <AircraftIcon size={26} heading={(flight.trueTrack ?? 0) - 90} />
          </View>
          <View style={styles.headerText}>
            <Text variant="titleLarge" color="onSurface">
              {callsign}
            </Text>
            <Text variant="bodyMedium" color="onSurfaceVariant">
              {flight.originCountry || 'Unknown origin'}
            </Text>
          </View>
          <View style={styles.phaseChip}>
            <Text variant="labelMedium" color="onSecondaryContainer">
              {phase}
            </Text>
          </View>
          {onDismiss ? (
            <IconButton name="close" size={20} onPress={onDismiss} />
          ) : null}
        </View>

        <View style={styles.lookBanner}>
          <Icon name="explore" size={18} color="onPrimaryContainer" />
          <Text
            variant="titleSmall"
            color="onPrimaryContainer"
            style={styles.lookText}
          >
            {lookHint(flight)}
          </Text>
        </View>

        <View style={[styles.grid, compact && styles.gridCompact]}>
          <Stat
            label="Altitude"
            value={formatAltitude(flight.baroAltitude ?? flight.geoAltitude, metric)}
          />
          <Stat label="Distance" value={formatDistance(flight.distanceKm, metric)} />
          <Stat label="Speed" value={formatSpeed(flight.velocity, metric)} />
          <Stat label="Heading" value={headingValue} />
          <Stat
            label="Vertical"
            value={`${vertical.symbol} ${formatVerticalRate(
              flight.verticalRate,
              metric,
            )}`}
          />
          <Stat
            label="Elevation"
            value={angle != null ? `${Math.round(angle)}° up` : '—'}
          />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: M3Shape.full,
    backgroundColor: M3Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  phaseChip: {
    backgroundColor: M3Colors.secondaryContainer,
    borderRadius: M3Shape.small,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  lookBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: M3Colors.primaryContainer,
    borderRadius: M3Shape.medium,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  lookText: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 4,
  },
  gridCompact: {
    rowGap: 0,
  },
  stat: {
    width: '50%',
    paddingVertical: 8,
    gap: 2,
  },
  statValue: {
    fontWeight: '600',
  },
});
