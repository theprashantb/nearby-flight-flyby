import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AircraftIcon } from '@/src/components/AircraftIcon';
import type { FlightState } from '@/src/types/flight';

interface AnimatedPlaneProps {
  flight: FlightState | null;
  visible: boolean;
  onAnimationComplete?: () => void;
  onPress?: () => void;
}

export function AnimatedPlane({
  flight,
  visible,
  onAnimationComplete,
  onPress,
}: AnimatedPlaneProps) {
  const translateX = useSharedValue(-140);
  const opacity = useSharedValue(0);
  const float = useSharedValue(0);
  const bank = useSharedValue(0);

  useEffect(() => {
    if (!visible || !flight) {
      opacity.value = withTiming(0, { duration: 300 });
      return;
    }

    translateX.value = -140;
    opacity.value = withTiming(1, { duration: 400 });

    float.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );

    bank.value = withSequence(
      withTiming(-6, { duration: 600 }),
      withTiming(4, { duration: 3200 }),
      withTiming(0, { duration: 700 }),
    );

    translateX.value = withTiming(
      460,
      {
        duration: 5200,
        easing: Easing.inOut(Easing.cubic),
      },
      (finished) => {
        if (finished && onAnimationComplete) {
          runOnJS(onAnimationComplete)();
        }
      },
    );
  }, [bank, flight?.icao24, float, onAnimationComplete, opacity, translateX, visible]);

  const planeStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: (float.value - 0.5) * 16 },
    ],
    opacity: opacity.value,
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${bank.value}deg` }],
  }));

  const trailStyle = useAnimatedStyle(() => ({
    opacity: opacity.value * 0.6,
  }));

  if (!flight) {
    return null;
  }

  return (
    <View style={styles.container} pointerEvents="box-none">
      <Animated.View style={[styles.planeWrap, planeStyle]}>
        <Animated.View style={[styles.trail, trailStyle]}>
          <LinearGradient
            colors={['rgba(125, 211, 252, 0)', 'rgba(125, 211, 252, 0.55)']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <Pressable onPress={onPress} hitSlop={16}>
          <Animated.View style={iconStyle}>
            <AircraftIcon
              size={58}
              heading={(flight.trueTrack ?? 90) - 90}
              color="#F8FAFC"
            />
          </Animated.View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  planeWrap: {
    position: 'absolute',
    top: '34%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  trail: {
    position: 'absolute',
    right: 38,
    width: 120,
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
});
