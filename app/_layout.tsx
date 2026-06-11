import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import '@/src/services/backgroundDetection';
import { syncBackgroundDetection } from '@/src/services/backgroundDetection';
import { M3Colors } from '@/src/theme/m3';

export {
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: M3Colors.background,
    card: M3Colors.surfaceContainer,
    text: M3Colors.onSurface,
    border: M3Colors.outlineVariant,
    primary: M3Colors.primary,
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
      void syncBackgroundDetection();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="flight/[icao]"
          options={{
            presentation: 'modal',
            headerShown: false,
            title: 'Flight',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
