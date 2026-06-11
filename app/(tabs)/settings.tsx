import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';

import {
  AppBar,
  Button,
  Card,
  Divider,
  Icon,
  IconButton,
  ListItem,
  SegmentedButtons,
  Text,
  TextField,
} from '@/src/components/m3';
import { useBackgroundDetection } from '@/src/hooks/useBackgroundDetection';
import {
  clearOpenSkyCredentials,
  getOpenSkyCredentials,
  saveOpenSkyCredentials,
  testOpenSkyConnection,
} from '@/src/services/opensky';
import { useFlightStore } from '@/src/store/flights';
import { M3Colors, M3Shape, M3Spacing } from '@/src/theme/m3';

function M3Switch({
  value,
  onValueChange,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: M3Colors.surfaceContainerHighest, true: M3Colors.primary }}
      thumbColor={value ? M3Colors.onPrimary : M3Colors.outline}
      ios_backgroundColor={M3Colors.surfaceContainerHighest}
    />
  );
}

export default function SettingsScreen() {
  const { settings, updateSettings, setOpenSkyStatus } = useFlightStore();
  const { enableBackgroundDetection, disableBackgroundDetection } =
    useBackgroundDetection();

  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [hasCredentials, setHasCredentials] = useState(false);
  const [secretMasked, setSecretMasked] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    void getOpenSkyCredentials().then((creds) => {
      const configured = Boolean(creds.clientId && creds.clientSecret);
      setClientId(creds.clientId ?? '');
      setClientSecret(creds.clientSecret ? '••••••••' : '');
      setSecretMasked(Boolean(creds.clientSecret));
      setHasCredentials(configured);
      setOpenSkyStatus({ credentialsConfigured: configured });
    });
  }, [setOpenSkyStatus]);

  const saveCredentials = useCallback(async () => {
    if (!clientId.trim()) {
      Alert.alert('Missing credentials', 'Enter your client ID.');
      return;
    }
    if (!clientSecret.trim() || (secretMasked && clientSecret.startsWith('••'))) {
      Alert.alert(
        'Re-enter secret',
        'Tap the secret field and paste your client secret again to save.',
      );
      return;
    }

    await saveOpenSkyCredentials(clientId, clientSecret);
    setHasCredentials(true);
    setClientSecret('••••••••');
    setSecretMasked(true);
    setTestResult(null);
    setOpenSkyStatus({ credentialsConfigured: true, authenticated: false });

    setTesting(true);
    const result = await testOpenSkyConnection();
    setTesting(false);
    setTestResult(result);
    setOpenSkyStatus({
      credentialsConfigured: true,
      authenticated: result.ok,
    });
  }, [clientId, clientSecret, secretMasked, setOpenSkyStatus]);

  const testConnection = useCallback(async () => {
    setTesting(true);
    setTestResult(null);
    const result = await testOpenSkyConnection();
    setTesting(false);
    setTestResult(result);
    setOpenSkyStatus({ authenticated: result.ok });
  }, [setOpenSkyStatus]);

  const handleSecretFocus = useCallback(() => {
    if (secretMasked) {
      setClientSecret('');
      setSecretMasked(false);
    }
  }, [secretMasked]);

  const removeCredentials = useCallback(async () => {
    await clearOpenSkyCredentials();
    setClientId('');
    setClientSecret('');
    setSecretMasked(false);
    setHasCredentials(false);
    setTestResult(null);
    setOpenSkyStatus({
      credentialsConfigured: false,
      authenticated: false,
      creditsRemaining: null,
    });
  }, [setOpenSkyStatus]);

  const toggleBackground = useCallback(
    async (enabled: boolean) => {
      try {
        if (enabled) {
          await enableBackgroundDetection();
        } else {
          await disableBackgroundDetection();
        }
      } catch (error) {
        Alert.alert(
          'Background detection',
          error instanceof Error
            ? error.message
            : 'Unable to enable background detection.',
        );
      }
    },
    [disableBackgroundDetection, enableBackgroundDetection],
  );

  return (
    <View style={styles.screen}>
      <AppBar title="Settings" large />
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="titleSmall" color="primary" style={styles.sectionLabel}>
          DETECTION
        </Text>
        <Card variant="filled" style={styles.card}>
          <ListItem
            headline="Detection radius"
            supporting={`${settings.detectionRadiusKm} km around you`}
            leadingIcon="explore"
            trailing={
              <View style={styles.stepper}>
                <IconButton
                  name="remove"
                  variant="tonal"
                  size={20}
                  onPress={() =>
                    updateSettings({
                      detectionRadiusKm: Math.max(
                        10,
                        settings.detectionRadiusKm - 10,
                      ),
                    })
                  }
                />
                <IconButton
                  name="add"
                  variant="tonal"
                  size={20}
                  onPress={() =>
                    updateSettings({
                      detectionRadiusKm: Math.min(
                        250,
                        settings.detectionRadiusKm + 10,
                      ),
                    })
                  }
                />
              </View>
            }
          />
          <Divider />
          <ListItem
            headline="Silent notifications"
            supporting="Pop-up card when a flight passes by"
            leadingIcon="info"
            trailing={
              <M3Switch
                value={settings.notificationsEnabled}
                onValueChange={(value) =>
                  updateSettings({ notificationsEnabled: value })
                }
              />
            }
          />
          <Divider />
          <ListItem
            headline="Background detection"
            supporting="Keep scanning when the app is closed"
            leadingIcon="navigation"
            trailing={
              <M3Switch
                value={settings.backgroundDetectionEnabled}
                onValueChange={toggleBackground}
              />
            }
          />
        </Card>

        <Text variant="titleSmall" color="primary" style={styles.sectionLabel}>
          UNITS
        </Text>
        <SegmentedButtons
          value={settings.useMetric ? 'metric' : 'imperial'}
          onChange={(value) => updateSettings({ useMetric: value === 'metric' })}
          options={[
            { value: 'metric', label: 'Metric' },
            { value: 'imperial', label: 'Imperial' },
          ]}
        />

        <Text variant="titleSmall" color="primary" style={styles.sectionLabel}>
          OPENSKY API
        </Text>
        <Card variant="filled" style={styles.card}>
          <Text variant="bodyMedium" color="onSurfaceVariant">
            Create an API client at opensky-network.org for higher rate limits.
            Anonymous access still works with reduced limits.
          </Text>
          <TextField
            label="Client ID"
            autoCapitalize="none"
            value={clientId}
            onChangeText={setClientId}
          />
          <TextField
            label="Client Secret"
            autoCapitalize="none"
            secureTextEntry
            value={clientSecret}
            onFocus={handleSecretFocus}
            onChangeText={setClientSecret}
          />
          <View style={styles.actions}>
            <Button label="Save & test" icon="key" onPress={saveCredentials} />
            {hasCredentials ? (
              <Button label="Test" variant="tonal" onPress={testConnection} />
            ) : null}
            {hasCredentials ? (
              <Button label="Clear" variant="text" onPress={removeCredentials} />
            ) : null}
          </View>

          {testing ? (
            <View style={styles.testRow}>
              <ActivityIndicator color={M3Colors.primary} />
              <Text variant="bodyMedium" color="onSurfaceVariant">
                Testing connection…
              </Text>
            </View>
          ) : null}

          {testResult && !testing ? (
            <View style={styles.testRow}>
              <Icon
                name={testResult.ok ? 'check' : 'error'}
                size={18}
                color={testResult.ok ? 'success' : 'error'}
              />
              <Text
                variant="bodyMedium"
                color={testResult.ok ? 'success' : 'error'}
                style={styles.testText}
              >
                {testResult.message}
              </Text>
            </View>
          ) : null}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: M3Colors.background,
  },
  content: {
    paddingHorizontal: M3Spacing.lg,
    paddingBottom: 48,
    gap: M3Spacing.sm,
  },
  sectionLabel: {
    marginTop: M3Spacing.lg,
    marginBottom: M3Spacing.xs,
    marginLeft: M3Spacing.xs,
    letterSpacing: 1,
  },
  card: {
    padding: M3Spacing.lg,
    gap: M3Spacing.md,
    borderRadius: M3Shape.large,
  },
  stepper: {
    flexDirection: 'row',
    gap: M3Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: M3Spacing.sm,
  },
  testRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: M3Spacing.sm,
  },
  testText: {
    flex: 1,
  },
});
