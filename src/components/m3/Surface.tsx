import type { ReactNode } from 'react';
import {
  StyleSheet,
  Text as RNText,
  View,
  type StyleProp,
  type TextProps,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import {
  M3Colors,
  M3Elevation,
  M3Shape,
  M3Type,
  type M3ColorRole,
  type M3ElevationLevel,
  type M3TypeToken,
} from '@/src/theme/m3';

interface SurfaceProps extends ViewProps {
  level?: M3ElevationLevel;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function Surface({
  level = 'level1',
  radius = M3Shape.large,
  style,
  children,
  ...rest
}: SurfaceProps) {
  return (
    <View
      style={[
        { backgroundColor: M3Elevation[level], borderRadius: radius },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

interface CardProps extends SurfaceProps {
  variant?: 'elevated' | 'filled' | 'outlined';
}

export function Card({
  variant = 'filled',
  level,
  radius = M3Shape.large,
  style,
  children,
  ...rest
}: CardProps) {
  const resolvedLevel: M3ElevationLevel =
    level ?? (variant === 'elevated' ? 'level2' : 'level1');

  return (
    <Surface
      level={resolvedLevel}
      radius={radius}
      style={[
        styles.card,
        variant === 'outlined' && {
          backgroundColor: M3Colors.surface,
          borderWidth: 1,
          borderColor: M3Colors.outlineVariant,
        },
        variant === 'elevated' && styles.elevatedShadow,
        style,
      ]}
      {...rest}
    >
      {children}
    </Surface>
  );
}

interface M3TextProps extends TextProps {
  variant?: M3TypeToken;
  color?: M3ColorRole | string;
  children?: ReactNode;
}

export function Text({
  variant = 'bodyMedium',
  color = 'onSurface',
  style,
  children,
  ...rest
}: M3TextProps) {
  const resolved = color in M3Colors ? M3Colors[color as M3ColorRole] : color;
  return (
    <RNText style={[M3Type[variant], { color: resolved }, style]} {...rest}>
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
  },
  elevatedShadow: {
    shadowColor: M3Colors.shadow,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
