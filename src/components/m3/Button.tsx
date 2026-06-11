import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Icon, type IconName } from '@/src/components/m3/Icon';
import { Text } from '@/src/components/m3/Surface';
import { M3Colors, M3Shape, type M3ColorRole } from '@/src/theme/m3';

type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const CONTAINER: Record<ButtonVariant, M3ColorRole | 'transparent'> = {
  filled: 'primary',
  tonal: 'secondaryContainer',
  outlined: 'transparent',
  text: 'transparent',
};

const CONTENT: Record<ButtonVariant, M3ColorRole> = {
  filled: 'onPrimary',
  tonal: 'onSecondaryContainer',
  outlined: 'primary',
  text: 'primary',
};

export function Button({
  label,
  onPress,
  variant = 'filled',
  icon,
  disabled = false,
  style,
}: ButtonProps) {
  const containerRole = CONTAINER[variant];
  const contentColor = M3Colors[CONTENT[variant]];
  const backgroundColor =
    containerRole === 'transparent' ? 'transparent' : M3Colors[containerRole];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      android_ripple={{ color: M3Colors.scrim + '22', borderless: false }}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor },
        variant === 'outlined' && {
          borderWidth: 1,
          borderColor: M3Colors.outline,
        },
        variant === 'text' && styles.text,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon ? (
        <Icon name={icon} size={18} color={CONTENT[variant]} />
      ) : null}
      <Text variant="labelLarge" style={{ color: contentColor }}>
        {label}
      </Text>
    </Pressable>
  );
}

interface IconButtonProps {
  name: IconName;
  onPress: () => void;
  variant?: 'standard' | 'filled' | 'tonal';
  size?: number;
  color?: M3ColorRole;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  name,
  onPress,
  variant = 'standard',
  size = 24,
  color,
  style,
}: IconButtonProps) {
  const backgroundColor =
    variant === 'filled'
      ? M3Colors.primary
      : variant === 'tonal'
        ? M3Colors.secondaryContainer
        : 'transparent';
  const iconColor: M3ColorRole =
    color ??
    (variant === 'filled'
      ? 'onPrimary'
      : variant === 'tonal'
        ? 'onSecondaryContainer'
        : 'onSurfaceVariant');

  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: M3Colors.onSurface + '22', borderless: true }}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Icon name={name} size={size} color={iconColor} />
    </Pressable>
  );
}

interface FabProps {
  icon: IconName;
  onPress: () => void;
  label?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function Fab({ icon, onPress, label, style, children }: FabProps) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: M3Colors.onPrimaryContainer + '33' }}
      style={({ pressed }) => [
        styles.fab,
        label ? styles.fabExtended : styles.fabRegular,
        pressed && styles.pressed,
        style,
      ]}
    >
      {children ?? <Icon name={icon} size={24} color="onPrimaryContainer" />}
      {label ? (
        <Text variant="labelLarge" color="onPrimaryContainer">
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 40,
    paddingHorizontal: 24,
    borderRadius: M3Shape.full,
  },
  text: {
    paddingHorizontal: 12,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.38,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: M3Shape.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: M3Colors.primaryContainer,
    shadowColor: M3Colors.shadow,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabRegular: {
    width: 56,
    height: 56,
    borderRadius: M3Shape.large,
  },
  fabExtended: {
    height: 56,
    paddingHorizontal: 20,
    borderRadius: M3Shape.large,
  },
});
