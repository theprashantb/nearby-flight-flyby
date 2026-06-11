import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface CloudConfig {
  top: string;
  width: number;
  height: number;
  opacity: number;
  duration: number;
  delay: number;
}

const CLOUDS: CloudConfig[] = [
  { top: '18%', width: 180, height: 50, opacity: 0.06, duration: 38000, delay: 0 },
  { top: '32%', width: 240, height: 64, opacity: 0.05, duration: 52000, delay: 4000 },
  { top: '55%', width: 160, height: 44, opacity: 0.045, duration: 44000, delay: 9000 },
];

function Cloud({ config }: { config: CloudConfig }) {
  const translateX = useSharedValue(-config.width);

  useEffect(() => {
    translateX.value = withDelay(
      config.delay,
      withRepeat(
        withTiming(420, {
          duration: config.duration,
          easing: Easing.linear,
        }),
        -1,
        false,
      ),
    );
  }, [config.delay, config.duration, config.width, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.cloud,
        {
          top: config.top as `${number}%`,
          width: config.width,
          height: config.height,
          borderRadius: config.height / 2,
          opacity: config.opacity,
        },
        animatedStyle,
      ]}
    />
  );
}

export function DriftingClouds() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {CLOUDS.map((config, index) => (
        <Cloud key={index} config={config} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cloud: {
    position: 'absolute',
    backgroundColor: '#E2E8F0',
  },
});
