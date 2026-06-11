import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconButton } from '@/src/components/m3/Button';
import { Text } from '@/src/components/m3/Surface';

interface AppBarProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  actions?: ReactNode;
  large?: boolean;
}

export function AppBar({
  title,
  subtitle,
  onBack,
  actions,
  large = false,
}: AppBarProps) {
  if (large) {
    return (
      <View style={styles.largeContainer}>
        <View style={styles.row}>
          {onBack ? (
            <IconButton name="arrowBack" onPress={onBack} />
          ) : (
            <View style={styles.spacer} />
          )}
          <View style={styles.actions}>{actions}</View>
        </View>
        <View style={styles.largeTitleWrap}>
          <Text variant="displaySmall" color="onSurface">
            {title}
          </Text>
          {subtitle ? (
            <Text variant="bodyMedium" color="onSurfaceVariant">
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      {onBack ? <IconButton name="arrowBack" onPress={onBack} /> : null}
      <View style={styles.titleWrap}>
        <Text variant="titleLarge" color="onSurface" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySmall" color="onSurfaceVariant" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.actions}>{actions}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: 8,
    gap: 4,
  },
  titleWrap: {
    flex: 1,
    paddingHorizontal: 8,
  },
  largeContainer: {
    paddingBottom: 12,
  },
  largeTitleWrap: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 2,
  },
  spacer: {
    width: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
