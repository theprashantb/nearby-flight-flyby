import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Icon, type IconName } from '@/src/components/m3/Icon';
import { Text } from '@/src/components/m3/Surface';
import { M3Colors, M3Shape } from '@/src/theme/m3';

interface ChipProps {
  label: string;
  icon?: IconName;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Chip({ label, icon, selected = false, onPress, style }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      android_ripple={{ color: M3Colors.onSurface + '22' }}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: M3Colors.secondaryContainer, borderColor: 'transparent' }
          : { borderColor: M3Colors.outlineVariant },
        pressed && onPress ? { opacity: 0.85 } : null,
        style,
      ]}
    >
      {selected ? (
        <Icon name="check" size={16} color="onSecondaryContainer" />
      ) : icon ? (
        <Icon name={icon} size={16} color="onSurfaceVariant" />
      ) : null}
      <Text
        variant="labelLarge"
        color={selected ? 'onSecondaryContainer' : 'onSurfaceVariant'}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: IconName;
}

interface SegmentedButtonsProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
}

export function SegmentedButtons<T extends string>({
  options,
  value,
  onChange,
  style,
}: SegmentedButtonsProps<T>) {
  return (
    <View style={[styles.segmentGroup, style]}>
      {options.map((option, index) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            android_ripple={{ color: M3Colors.onSurface + '22' }}
            style={[
              styles.segment,
              index === 0 && styles.segmentFirst,
              index === options.length - 1 && styles.segmentLast,
              active && { backgroundColor: M3Colors.secondaryContainer },
            ]}
          >
            {active ? (
              <Icon name="check" size={16} color="onSecondaryContainer" />
            ) : option.icon ? (
              <Icon name={option.icon} size={16} color="onSurface" />
            ) : null}
            <Text
              variant="labelLarge"
              color={active ? 'onSecondaryContainer' : 'onSurface'}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

interface ListItemProps {
  headline: string;
  supporting?: string;
  leadingIcon?: IconName;
  trailing?: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ListItem({
  headline,
  supporting,
  leadingIcon,
  trailing,
  onPress,
  style,
}: ListItemProps) {
  const content = (
    <View style={[styles.listItem, style]}>
      {leadingIcon ? (
        <View style={styles.listLeading}>
          <Icon name={leadingIcon} size={22} color="onSurfaceVariant" />
        </View>
      ) : null}
      <View style={styles.listText}>
        <Text variant="bodyLarge" color="onSurface">
          {headline}
        </Text>
        {supporting ? (
          <Text variant="bodyMedium" color="onSurfaceVariant">
            {supporting}
          </Text>
        ) : null}
      </View>
      {trailing ? <View style={styles.listTrailing}>{trailing}</View> : null}
    </View>
  );

  if (!onPress) return content;
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: M3Colors.onSurface + '18' }}
    >
      {content}
    </Pressable>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 32,
    paddingHorizontal: 14,
    borderRadius: M3Shape.small,
    borderWidth: 1,
  },
  segmentGroup: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: M3Colors.outline,
    borderRadius: M3Shape.full,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 12,
  },
  segmentFirst: {
    borderTopLeftRadius: M3Shape.full,
    borderBottomLeftRadius: M3Shape.full,
  },
  segmentLast: {
    borderLeftWidth: 1,
    borderLeftColor: M3Colors.outline,
    borderTopRightRadius: M3Shape.full,
    borderBottomRightRadius: M3Shape.full,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    minHeight: 56,
  },
  listLeading: {
    width: 24,
    alignItems: 'center',
  },
  listText: {
    flex: 1,
    gap: 2,
  },
  listTrailing: {
    alignItems: 'flex-end',
  },
  divider: {
    height: 1,
    backgroundColor: M3Colors.outlineVariant,
  },
});
