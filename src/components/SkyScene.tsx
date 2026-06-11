import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedPlane } from '@/src/components/AnimatedPlane';
import { Card, Icon, Text } from '@/src/components/m3';
import { DriftingClouds } from '@/src/components/DriftingClouds';
import { FlightCard } from '@/src/components/FlightCard';
import { OpenSkyStatusBanner } from '@/src/components/OpenSkyStatusBanner';
import { PressableScale } from '@/src/components/PressableScale';
import { RadarScope } from '@/src/components/RadarScope';
import { DEFAULT_OPENSKY_STATUS, type OpenSkyStatus } from '@/src/store/flights';
import { Starfield } from '@/src/components/Starfield';
import { M3Colors, M3Shape } from '@/src/theme/m3';
import type { FlightState } from '@/src/types/flight';

interface SkySceneProps {
  nearestFlight: FlightState | null;
  activeFlight: FlightState | null;
  showFlyBy: boolean;
  isLoading: boolean;
  error: string | null;
  lastUpdated: number | null;
  metric: boolean;
  nearbyFlights: FlightState[];
  fetchedCount: number;
  radiusKm: number;
  openSkyStatus: OpenSkyStatus;
  rateLimitRetryAt: number | null;
  onRefresh: () => void;
  onOpenSettings: () => void;
  onDismissFlyBy: () => void;
  onSelectFlight: (flight: FlightState) => void;
}

function formatUpdatedAt(timestamp: number | null): string {
  if (!timestamp) return 'Waiting for data';
  const seconds = Math.round((Date.now() - timestamp) / 1000);
  if (seconds < 5) return 'Updated just now';
  if (seconds < 60) return `Updated ${seconds}s ago`;
  return `Updated ${Math.round(seconds / 60)}m ago`;
}

function RefreshButton({
  loading,
  onPress,
}: {
  loading: boolean;
  onPress: () => void;
}) {
  const spin = useSharedValue(0);

  useEffect(() => {
    if (loading) {
      spin.value = withRepeat(
        withTiming(360, { duration: 900, easing: Easing.linear }),
        -1,
        false,
      );
    } else {
      spin.value = withTiming(0, { duration: 200 });
    }
  }, [loading, spin]);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));

  return (
    <PressableScale onPress={onPress} style={styles.refreshButton} scaleTo={0.88}>
      <Animated.View style={style}>
        <Icon name="refresh" size={24} color="onSecondaryContainer" />
      </Animated.View>
    </PressableScale>
  );
}

export function SkyScene({
  nearestFlight,
  activeFlight,
  showFlyBy,
  isLoading,
  error,
  lastUpdated,
  metric,
  nearbyFlights,
  fetchedCount,
  radiusKm,
  openSkyStatus,
  rateLimitRetryAt,
  onRefresh,
  onOpenSettings,
  onDismissFlyBy,
  onSelectFlight,
}: SkySceneProps) {
  const displayFlight = showFlyBy ? activeFlight : nearestFlight;
  const inRangeCount = nearbyFlights.length;
  const outOfRangeCount = Math.max(fetchedCount - inRangeCount, 0);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[M3Colors.background, '#10242F', '#0B3243']}
        style={StyleSheet.absoluteFill}
      />
      <Starfield />
      <DriftingClouds />

      <AnimatedPlane
        flight={activeFlight}
        visible={showFlyBy}
        onAnimationComplete={onDismissFlyBy}
        onPress={() => activeFlight && onSelectFlight(activeFlight)}
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text variant="labelMedium" color="primary" style={styles.eyebrow}>
              FLIGHT PASSBY
            </Text>
            <Text variant="headlineMedium" color="onSurface">
              {displayFlight
                ? displayFlight.callsign ?? displayFlight.icao24.toUpperCase()
                : 'Scanning the sky'}
            </Text>
            <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.status}>
              {error ??
                (isLoading
                  ? 'Fetching live aircraft data…'
                  : `${formatUpdatedAt(lastUpdated)} · ${inRangeCount} in range`)}
            </Text>
          </View>
          <RefreshButton loading={isLoading} onPress={onRefresh} />
        </View>

        <OpenSkyStatusBanner
          status={openSkyStatus ?? DEFAULT_OPENSKY_STATUS}
          rateLimitRetryAt={rateLimitRetryAt}
          onPressSettings={onOpenSettings}
        />

        {!showFlyBy ? (
          <Animated.View
            entering={FadeIn.duration(500)}
            style={styles.radarRegion}
          >
            <RadarScope
              flights={nearbyFlights}
              radiusKm={radiusKm}
              nearestIcao={nearestFlight?.icao24}
              size={300}
              onSelectFlight={onSelectFlight}
            />
            {inRangeCount === 0 ? (
              <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.radarHint}>
                {outOfRangeCount > 0
                  ? `${outOfRangeCount} aircraft nearby but beyond ${radiusKm} km — widen the radius in settings.`
                  : 'No aircraft from OpenSky here yet. Refresh, widen the radius, or add API keys in settings.'}
              </Text>
            ) : (
              <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.radarHint}>
                Tap an aircraft to see details
                {outOfRangeCount > 0 ? ` · ${outOfRangeCount} more beyond range` : ''}
              </Text>
            )}
          </Animated.View>
        ) : (
          <View style={styles.radarRegion} />
        )}

        {displayFlight ? (
          <Animated.View
            key={displayFlight.icao24}
            entering={FadeInDown.springify().damping(16)}
          >
            <FlightCard
              flight={displayFlight}
              metric={metric}
              onPress={() => onSelectFlight(displayFlight)}
              onDismiss={showFlyBy ? onDismissFlyBy : undefined}
              compact
            />
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.duration(400)}>
            <Card variant="filled" style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Icon name="explore" size={28} color="onSurfaceVariant" />
              </View>
              <Text variant="titleMedium" color="onSurface">
                No aircraft nearby
              </Text>
              <Text variant="bodyMedium" color="onSurfaceVariant">
                Move outdoors or widen the detection radius in settings.
              </Text>
            </Card>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 24,
    paddingTop: 64,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  eyebrow: {
    marginBottom: 2,
  },
  status: {
    marginTop: 4,
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: M3Shape.full,
    backgroundColor: M3Colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarRegion: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  radarHint: {
    textAlign: 'center',
  },
  emptyCard: {
    padding: 24,
    gap: 8,
    alignItems: 'flex-start',
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: M3Shape.full,
    backgroundColor: M3Colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
});
