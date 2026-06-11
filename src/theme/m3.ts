import type { TextStyle } from 'react-native';

/**
 * Material 3 design tokens.
 *
 * Dark color scheme generated from a sky-blue source color (#38BDF8),
 * following the M3 tonal palette + surface-container elevation model.
 * Everything in the app references these roles instead of ad-hoc hex values.
 */

export const M3Colors = {
  primary: '#7CD4FD',
  onPrimary: '#003547',
  primaryContainer: '#004D66',
  onPrimaryContainer: '#C2E8FF',

  secondary: '#B4CAD6',
  onSecondary: '#1F333D',
  secondaryContainer: '#354A54',
  onSecondaryContainer: '#D0E6F2',

  tertiary: '#C7C2EA',
  onTertiary: '#2F2D4C',
  tertiaryContainer: '#454364',
  onTertiaryContainer: '#E4DFFF',

  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',

  success: '#7DD8A0',
  onSuccess: '#00391E',
  successContainer: '#00522E',
  onSuccessContainer: '#99F6BB',

  background: '#0E1417',
  onBackground: '#DEE3E7',

  surface: '#0E1417',
  onSurface: '#DEE3E7',
  surfaceVariant: '#40484C',
  onSurfaceVariant: '#BFC8CD',

  // M3 surface-container elevation tiers (dark)
  surfaceDim: '#0E1417',
  surfaceBright: '#343A3D',
  surfaceContainerLowest: '#090F12',
  surfaceContainerLow: '#161C1F',
  surfaceContainer: '#1A2023',
  surfaceContainerHigh: '#252B2E',
  surfaceContainerHighest: '#2F3538',

  outline: '#899297',
  outlineVariant: '#3F484C',

  inverseSurface: '#DEE3E7',
  inverseOnSurface: '#2B3134',
  inversePrimary: '#126887',

  scrim: '#000000',
  shadow: '#000000',
} as const;

export type M3ColorRole = keyof typeof M3Colors;

/** Opacity values for M3 interaction state layers. */
export const M3State = {
  hover: 0.08,
  focus: 0.1,
  pressed: 0.1,
  dragged: 0.16,
  disabledContainer: 0.12,
  disabledContent: 0.38,
} as const;

/** M3 corner shape scale. */
export const M3Shape = {
  none: 0,
  extraSmall: 4,
  small: 8,
  medium: 12,
  large: 16,
  extraLarge: 28,
  full: 999,
} as const;

/** 4dp spacing grid. */
export const M3Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

type TypeToken = Pick<
  TextStyle,
  'fontSize' | 'lineHeight' | 'fontWeight' | 'letterSpacing'
>;

/** M3 type scale (Roboto-equivalent metrics). */
export const M3Type = {
  displayLarge: { fontSize: 57, lineHeight: 64, fontWeight: '400', letterSpacing: -0.25 },
  displayMedium: { fontSize: 45, lineHeight: 52, fontWeight: '400', letterSpacing: 0 },
  displaySmall: { fontSize: 36, lineHeight: 44, fontWeight: '400', letterSpacing: 0 },

  headlineLarge: { fontSize: 32, lineHeight: 40, fontWeight: '400', letterSpacing: 0 },
  headlineMedium: { fontSize: 28, lineHeight: 36, fontWeight: '400', letterSpacing: 0 },
  headlineSmall: { fontSize: 24, lineHeight: 32, fontWeight: '400', letterSpacing: 0 },

  titleLarge: { fontSize: 22, lineHeight: 28, fontWeight: '400', letterSpacing: 0 },
  titleMedium: { fontSize: 16, lineHeight: 24, fontWeight: '600', letterSpacing: 0.15 },
  titleSmall: { fontSize: 14, lineHeight: 20, fontWeight: '600', letterSpacing: 0.1 },

  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: '400', letterSpacing: 0.5 },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: 0.25 },
  bodySmall: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0.4 },

  labelLarge: { fontSize: 14, lineHeight: 20, fontWeight: '600', letterSpacing: 0.1 },
  labelMedium: { fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.5 },
  labelSmall: { fontSize: 11, lineHeight: 16, fontWeight: '600', letterSpacing: 0.5 },
} satisfies Record<string, TypeToken>;

export type M3TypeToken = keyof typeof M3Type;

/**
 * Surface tint overlay colors per elevation level. In M3 dark themes,
 * higher elevation uses a higher surface-container tone rather than shadow.
 */
export const M3Elevation = {
  level0: M3Colors.surface,
  level1: M3Colors.surfaceContainerLow,
  level2: M3Colors.surfaceContainer,
  level3: M3Colors.surfaceContainerHigh,
  level4: M3Colors.surfaceContainerHigh,
  level5: M3Colors.surfaceContainerHighest,
} as const;

export type M3ElevationLevel = keyof typeof M3Elevation;
