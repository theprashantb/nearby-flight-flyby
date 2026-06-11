# Flight PassBy

A minimal cross-platform React Native app that detects real aircraft flying near you using the [OpenSky Network](https://opensky-network.org) API, animates a fly-by across the sky, shows an interactive flight card, sends silent notifications, and updates home-screen widgets on iOS and Android.

## Features

- Live aircraft detection via OpenSky `/states/all` bounding-box queries
- Elegant sky scene with animated aircraft fly-by
- Interactive flight detail card
- Silent local notifications when a flight passes nearby
- iOS WidgetKit widget (`@bacons/apple-targets`)
- Android home-screen widget (`react-native-android-widget`)
- Optional background location monitoring (best-effort, OS-dependent)

## Requirements

- Node.js 20+
- Expo SDK 56
- **Custom dev client or EAS build** (widgets, background location, and notifications do not work in Expo Go)
- Apple Developer account for iOS widget testing on a physical device
- OpenSky API client credentials (recommended for higher rate limits)

## Setup

```bash
npm install
```

### OpenSky credentials

1. Create an account at [opensky-network.org](https://opensky-network.org)
2. Go to **Account → API Client** and create a client
3. Copy the `client_id` and `client_secret`
4. Enter them in the in-app **Settings** screen

Anonymous access works without credentials but has much lower rate limits.

### iOS configuration

Update `app.json`:

- Replace `YOUR_APPLE_TEAM_ID` with your Apple Team ID
- Ensure the App Group `group.com.flightpassby.app` is enabled for your app ID in the Apple Developer portal

### Development build

```bash
# Generate native projects
npx expo prebuild

# iOS (macOS required)
npx expo run:ios

# Android
npx expo run:android
```

Or with EAS:

```bash
npx eas build --profile development --platform all
```

## Project structure

```
app/                    # Expo Router screens
src/
  components/           # SkyScene, AnimatedPlane, FlightCard
  hooks/                # Polling + background detection
  services/             # OpenSky, notifications, widgets
  store/                # Zustand state
  widgets/              # Android widget UI
targets/widget/         # iOS WidgetKit Swift target
```

## How detection works

1. The app reads your GPS position
2. It queries OpenSky for aircraft in a small bounding box around you
3. The nearest in-range aircraft is shown on screen and pushed to widgets
4. Faster, closer aircraft trigger the fly-by animation and a silent notification
5. The same flight is not re-announced for 5 minutes

## Rate limits

OpenSky uses a credit-based system. Keep the detection radius modest (default 15 km) and poll interval at 12+ seconds. If you receive HTTP 429, the app backs off automatically.

## Background detection

Enable **Background detection** in Settings. This uses background location updates and is subject to iOS/Android battery and permission policies. It is best-effort and may not run continuously when the app is force-closed.

## Widgets

### iOS

After `expo prebuild`, add the **Nearest Flight** widget from the home-screen widget gallery.

### Android

Long-press the home screen → Widgets → **Nearest Flight**.

## License

MIT
