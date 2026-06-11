import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

import {
  fetchNearbyFlights,
  markFlightAnnounced,
  selectNearestFlight,
  selectPassingFlight,
  shouldAnnounceFlight,
} from '@/src/services/detection';
import { scheduleFlyByNotification } from '@/src/services/notifications';
import { updateWidgets } from '@/src/services/widgetBridge';
import { useFlightStore } from '@/src/store/flights';

export const BACKGROUND_FLIGHT_TASK = 'background-flight-detection';

TaskManager.defineTask(BACKGROUND_FLIGHT_TASK, async () => {
  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const location = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };

    const { settings } = useFlightStore.getState();
    const { flights } = await fetchNearbyFlights(
      location,
      settings.detectionRadiusKm,
    );
    const nearest = selectNearestFlight(flights, settings.detectionRadiusKm);
    const passing = selectPassingFlight(flights, settings.detectionRadiusKm);

    await updateWidgets(nearest, settings.useMetric);

    if (
      passing &&
      settings.notificationsEnabled &&
      shouldAnnounceFlight(passing.icao24)
    ) {
      markFlightAnnounced(passing.icao24);
      await scheduleFlyByNotification(passing, settings.useMetric);
    }
  } catch {
    // Background updates are best-effort.
  }
});

export async function enableBackgroundDetection(): Promise<void> {
  const foreground = await Location.requestForegroundPermissionsAsync();
  if (foreground.status !== 'granted') {
    throw new Error('Foreground location permission is required.');
  }

  const background = await Location.requestBackgroundPermissionsAsync();
  if (background.status !== 'granted') {
    throw new Error('Background location permission is required.');
  }

  const isRegistered = await TaskManager.isTaskRegisteredAsync(
    BACKGROUND_FLIGHT_TASK,
  );

  if (!isRegistered) {
    await Location.startLocationUpdatesAsync(BACKGROUND_FLIGHT_TASK, {
      accuracy: Location.Accuracy.Balanced,
      distanceInterval: 250,
      timeInterval: 60_000,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: 'Flight PassBy',
        notificationBody: 'Watching for aircraft overhead',
      },
    });
  }

  useFlightStore.getState().updateSettings({ backgroundDetectionEnabled: true });
}

export async function disableBackgroundDetection(): Promise<void> {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(
    BACKGROUND_FLIGHT_TASK,
  );

  if (isRegistered) {
    await Location.stopLocationUpdatesAsync(BACKGROUND_FLIGHT_TASK);
  }

  useFlightStore.getState().updateSettings({ backgroundDetectionEnabled: false });
}

export async function syncBackgroundDetection(): Promise<void> {
  const { settings } = useFlightStore.getState();
  if (!settings.backgroundDetectionEnabled) {
    return;
  }

  try {
    await enableBackgroundDetection();
  } catch {
    useFlightStore.getState().updateSettings({ backgroundDetectionEnabled: false });
  }
}
