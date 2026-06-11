import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface StarConfig {
  top: string;
  left: string;
  size: number;
  baseOpacity: number;
  delay: number;
  duration: number;
}

function Star({ config }: { config: StarConfig }) {
  const twinkle = useSharedValue(config.baseOpacity);

  useEffect(() => {
    twinkle.value = withDelay(
      config.delay,
      withRepeat(
        withTiming(config.baseOpacity + 0.5, {
          duration: config.duration,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true,
      ),
    );
  }, [config.baseOpacity, config.delay, config.duration, twinkle]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: twinkle.value,
  }));

  return (
    <Animated.View
      style={[
        styles.star,
        {
          top: config.top as `${number}%`,
          left: config.left as `${number}%`,
          width: config.size,
          height: config.size,
          borderRadius: config.size / 2,
        },
        animatedStyle,
      ]}
    />
  );
}

export function Starfield({ count = 32 }: { count?: number }) {
  const stars = useMemo<StarConfig[]>(() => {
    return Array.from({ length: count }).map((_, index) => {
      const seed = index * 9301 + 49297;
      const rand = (n: number) => ((seed * (n + 1)) % 233280) / 233280;
      return {
        top: `${Math.round(rand(1) * 92)}`,
        left: `${Math.round(rand(2) * 96)}`,
        size: 1.5 + rand(3) * 2,
        baseOpacity: 0.15 + rand(4) * 0.35,
        delay: Math.round(rand(5) * 2500),
        duration: 1600 + Math.round(rand(6) * 2200),
      };
    });
  }, [count]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {stars.map((config, index) => (
        <Star key={index} config={config} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  star: {
    position: 'absolute',
    backgroundColor: '#E2E8F0',
  },
});
