import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line } from 'react-native-svg';

import { AircraftIcon } from '@/src/components/AircraftIcon';
import { compassPoint } from '@/src/utils/flightInfo';

interface LookCompassProps {
  bearing: number;
  heading: number | null;
  size?: number;
}

export function LookCompass({ bearing, heading, size = 200 }: LookCompassProps) {
  const radius = size / 2;
  const markerRadius = radius - 26;
  const angle = useSharedValue(bearing);

  useEffect(() => {
    angle.value = withTiming(bearing, { duration: 600 });
  }, [angle, bearing]);

  const markerStyle = useAnimatedStyle(() => {
    const rad = ((angle.value - 90) * Math.PI) / 180;
    return {
      transform: [
        { translateX: markerRadius * Math.cos(rad) },
        { translateY: markerRadius * Math.sin(rad) },
      ],
    };
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={radius}
          cy={radius}
          r={radius - 2}
          stroke="rgba(148, 163, 184, 0.25)"
          strokeWidth={2}
          fill="rgba(15, 23, 42, 0.6)"
        />
        <Circle
          cx={radius}
          cy={radius}
          r={radius - 14}
          stroke="rgba(148, 163, 184, 0.12)"
          strokeWidth={1}
          fill="none"
        />
        <Line
          x1={radius}
          y1={8}
          x2={radius}
          y2={18}
          stroke="#38BDF8"
          strokeWidth={2}
        />
      </Svg>

      <Text style={[styles.cardinal, styles.north]}>N</Text>
      <Text style={[styles.cardinal, styles.east]}>E</Text>
      <Text style={[styles.cardinal, styles.south]}>S</Text>
      <Text style={[styles.cardinal, styles.west]}>W</Text>

      <Animated.View style={[styles.marker, markerStyle]}>
        <AircraftIcon size={34} heading={(heading ?? bearing) - 90} color="#38BDF8" />
      </Animated.View>

      <View style={styles.center}>
        <Text style={styles.youLabel}>YOU</Text>
        <Text style={styles.centerDir}>{compassPoint(bearing)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  cardinal: {
    position: 'absolute',
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  north: { top: 22 },
  south: { bottom: 22 },
  east: { right: 22 },
  west: { left: 22 },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  youLabel: {
    color: '#475569',
    fontSize: 10,
    letterSpacing: 1,
  },
  centerDir: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '700',
    marginTop: 2,
  },
  marker: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
