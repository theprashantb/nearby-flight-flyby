import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { FlightState } from '@/src/types/flight';
import { formatAltitude, formatDistance } from '@/src/utils/geo';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermissions(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: false,
      allowSound: false,
    },
  });

  return (
    requested.granted ||
    requested.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

export async function setupNotificationChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('flyby', {
      name: 'Flight fly-by',
      importance: Notifications.AndroidImportance.LOW,
      vibrationPattern: [0],
      lightColor: '#38BDF8',
      sound: null,
      enableVibrate: false,
    });
  }
}

export async function scheduleFlyByNotification(
  flight: FlightState,
  metric: boolean,
): Promise<void> {
  const callsign = flight.callsign ?? flight.icao24.toUpperCase();
  const altitude = formatAltitude(flight.baroAltitude ?? flight.geoAltitude, metric);
  const distance = formatDistance(flight.distanceKm, metric);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Aircraft overhead',
      body: `${callsign} · ${altitude} · ${distance} away`,
      data: {
        icao24: flight.icao24,
        screen: 'flight',
      },
      sound: false,
      ...(Platform.OS === 'android' ? { channelId: 'flyby' } : {}),
    },
    trigger: null,
  });
}

export function addNotificationResponseListener(
  handler: (icao24: string) => void,
): Notifications.EventSubscription {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    const icao24 = response.notification.request.content.data?.icao24;
    if (typeof icao24 === 'string') {
      handler(icao24);
    }
  });
}
