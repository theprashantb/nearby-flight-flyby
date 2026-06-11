import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line } from 'react-native-svg';

import { AircraftIcon } from '@/src/components/AircraftIcon';
import { PressableScale } from '@/src/components/PressableScale';
import type { FlightState } from '@/src/types/flight';
import { toRadians } from '@/src/utils/geo';

interface RadarScopeProps {
  flights: FlightState[];
  radiusKm: number;
  nearestIcao?: string | null;
  size?: number;
  onSelectFlight: (flight: FlightState) => void;
}

function RadarBlip({
  flight,
  cx,
  cy,
  maxRadius,
  radiusKm,
  isNearest,
  onPress,
}: {
  flight: FlightState;
  cx: number;
  cy: number;
  maxRadius: number;
  radiusKm: number;
  isNearest: boolean;
  onPress: () => void;
}) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: isNearest ? 1200 : 1800, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );
  }, [isNearest, pulse]);

  const ratio = Math.min(flight.distanceKm / radiusKm, 1);
  const r = ratio * maxRadius;
  const rad = toRadians(flight.bearing);
  const x = cx + r * Math.sin(rad);
  const y = cy - r * Math.cos(rad);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.6 * (1 - pulse.value),
    transform: [{ scale: 0.6 + pulse.value * 1.8 }],
  }));

  const blipSize = isNearest ? 30 : 24;

  return (
    <View
      style={[
        styles.blipContainer,
        { left: x - blipSize, top: y - blipSize, width: blipSize * 2, height: blipSize * 2 },
      ]}
    >
      <Animated.View
        style={[
          styles.pulseRing,
          {
            borderColor: isNearest ? '#38BDF8' : '#7DD3FC',
          },
          ringStyle,
        ]}
      />
      <PressableScale onPress={onPress} scaleTo={0.82} style={styles.blipPressable}>
        <AircraftIcon
          size={blipSize}
          heading={(flight.trueTrack ?? 0) - 90}
          color={isNearest ? '#38BDF8' : '#CBD5F5'}
        />
      </PressableScale>
    </View>
  );
}

export function RadarScope({
  flights,
  radiusKm,
  nearestIcao,
  size = 300,
  onSelectFlight,
}: RadarScopeProps) {
  const sweep = useSharedValue(0);
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = size / 2 - 26;

  useEffect(() => {
    sweep.value = withRepeat(
      withTiming(360, { duration: 4500, easing: Easing.linear }),
      -1,
      false,
    );
  }, [sweep]);

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sweep.value}deg` }],
  }));

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={cx} cy={cy} r={maxRadius} fill="rgba(56, 189, 248, 0.04)" />
        <Circle
          cx={cx}
          cy={cy}
          r={maxRadius}
          stroke="rgba(56, 189, 248, 0.25)"
          strokeWidth={1.5}
          fill="none"
        />
        <Circle
          cx={cx}
          cy={cy}
          r={maxRadius * 0.66}
          stroke="rgba(56, 189, 248, 0.16)"
          strokeWidth={1}
          fill="none"
        />
        <Circle
          cx={cx}
          cy={cy}
          r={maxRadius * 0.33}
          stroke="rgba(56, 189, 248, 0.16)"
          strokeWidth={1}
          fill="none"
        />
        <Line
          x1={cx}
          y1={cy - maxRadius}
          x2={cx}
          y2={cy + maxRadius}
          stroke="rgba(56, 189, 248, 0.1)"
          strokeWidth={1}
        />
        <Line
          x1={cx - maxRadius}
          y1={cy}
          x2={cx + maxRadius}
          y2={cy}
          stroke="rgba(56, 189, 248, 0.1)"
          strokeWidth={1}
        />
      </Svg>

      <Animated.View style={[styles.sweep, { width: size, height: size }, sweepStyle]}>
        <View style={[styles.beam, { height: maxRadius, top: cy - maxRadius, left: cx - 1 }]}>
          <LinearGradient
            colors={['rgba(56, 189, 248, 0.5)', 'rgba(56, 189, 248, 0)']}
            style={StyleSheet.absoluteFill}
          />
        </View>
      </Animated.View>

      <Text style={[styles.cardinal, styles.north]}>N</Text>
      <Text style={[styles.cardinal, styles.east]}>E</Text>
      <Text style={[styles.cardinal, styles.south]}>S</Text>
      <Text style={[styles.cardinal, styles.west]}>W</Text>

      <View style={styles.center}>
        <View style={styles.centerDot} />
      </View>

      {flights.map((flight) => (
        <RadarBlip
          key={flight.icao24}
          flight={flight}
          cx={cx}
          cy={cy}
          maxRadius={maxRadius}
          radiusKm={radiusKm}
          isNearest={flight.icao24 === nearestIcao}
          onPress={() => onSelectFlight(flight)}
        />
      ))}

      <Text style={styles.rangeLabel}>{radiusKm} km</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sweep: {
    position: 'absolute',
    alignItems: 'center',
  },
  beam: {
    position: 'absolute',
    width: 2,
  },
  cardinal: {
    position: 'absolute',
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  north: { top: 4 },
  south: { bottom: 4 },
  east: { right: 6 },
  west: { left: 6 },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#38BDF8',
  },
  blipContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  blipPressable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rangeLabel: {
    position: 'absolute',
    bottom: 2,
    right: 10,
    color: '#475569',
    fontSize: 10,
  },
});
