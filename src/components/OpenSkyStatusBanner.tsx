import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName, Text } from '@/src/components/m3';
import { DEFAULT_OPENSKY_STATUS, type OpenSkyStatus } from '@/src/store/flights';
import { M3Colors, M3Shape, type M3ColorRole } from '@/src/theme/m3';

interface OpenSkyStatusBannerProps {
  status: OpenSkyStatus | undefined;
  rateLimitRetryAt: number | null;
  onPressSettings: () => void;
}

function secondsUntilRetry(retryAt: number | null): number | null {
  if (!retryAt) return null;
  const remaining = Math.ceil((retryAt - Date.now()) / 1000);
  return remaining > 0 ? remaining : null;
}

type Tone = 'error' | 'warning' | 'success';

const TONE: Record<
  Tone,
  { container: M3ColorRole; on: M3ColorRole; icon: IconName }
> = {
  error: { container: 'errorContainer', on: 'onErrorContainer', icon: 'error' },
  warning: {
    container: 'tertiaryContainer',
    on: 'onTertiaryContainer',
    icon: 'info',
  },
  success: {
    container: 'successContainer',
    on: 'onSuccessContainer',
    icon: 'check',
  },
};

function Banner({
  tone,
  title,
  body,
  onPress,
  action,
}: {
  tone: Tone;
  title: string;
  body?: string;
  onPress?: () => void;
  action?: string;
}) {
  const palette = TONE[tone];
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      android_ripple={onPress ? { color: M3Colors.scrim + '22' } : undefined}
      style={[styles.banner, { backgroundColor: M3Colors[palette.container] }]}
    >
      <Icon name={palette.icon} size={20} color={palette.on} />
      <View style={styles.bannerText}>
        <Text variant="titleSmall" color={palette.on}>
          {title}
        </Text>
        {body ? (
          <Text variant="bodySmall" color={palette.on} style={styles.bannerBody}>
            {body}
          </Text>
        ) : null}
      </View>
      {action ? (
        <Text variant="labelLarge" color={palette.on}>
          {action}
        </Text>
      ) : null}
    </Pressable>
  );
}

export function OpenSkyStatusBanner({
  status: rawStatus,
  rateLimitRetryAt,
  onPressSettings,
}: OpenSkyStatusBannerProps) {
  const status = rawStatus ?? DEFAULT_OPENSKY_STATUS;
  const [retrySeconds, setRetrySeconds] = useState<number | null>(
    secondsUntilRetry(rateLimitRetryAt),
  );

  useEffect(() => {
    setRetrySeconds(secondsUntilRetry(rateLimitRetryAt));
    if (!rateLimitRetryAt) return;

    const interval = setInterval(() => {
      setRetrySeconds(secondsUntilRetry(rateLimitRetryAt));
    }, 1000);

    return () => clearInterval(interval);
  }, [rateLimitRetryAt]);

  if (retrySeconds != null) {
    return (
      <Banner
        tone="error"
        title="OpenSky rate limited"
        body={`Retrying in ${retrySeconds}s. Add API credentials for higher limits and more aircraft.`}
        action="Settings"
        onPress={onPressSettings}
      />
    );
  }

  if (!status.credentialsConfigured) {
    return (
      <Banner
        tone="warning"
        title="Anonymous OpenSky access"
        body="Limited coverage (~400 credits/day). Add API keys for more flights."
        action="Add keys"
        onPress={onPressSettings}
      />
    );
  }

  if (status.credentialsConfigured && !status.authenticated) {
    return (
      <Banner
        tone="warning"
        title="OpenSky credentials not working"
        body="Keys are saved but authentication failed. Tap to check them."
        action="Fix"
        onPress={onPressSettings}
      />
    );
  }

  if (status.creditsRemaining != null && status.creditsRemaining < 500) {
    return (
      <Banner
        tone="warning"
        title="OpenSky credits low"
        body={`${status.creditsRemaining} credits remaining today. Polling may pause soon.`}
        onPress={onPressSettings}
      />
    );
  }

  if (status.authenticated) {
    return (
      <View style={styles.okChip}>
        <View style={styles.okDot} />
        <Text variant="labelMedium" color="onSuccessContainer">
          OpenSky connected
          {status.creditsRemaining != null
            ? ` · ${status.creditsRemaining.toLocaleString()} credits`
            : ''}
        </Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: M3Shape.medium,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  bannerText: {
    flex: 1,
    gap: 2,
  },
  bannerBody: {
    opacity: 0.9,
  },
  okChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    backgroundColor: M3Colors.successContainer,
    borderRadius: M3Shape.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  okDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: M3Colors.onSuccessContainer,
  },
});
