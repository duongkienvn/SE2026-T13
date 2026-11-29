import type { ColorSchemeName, TextStyle } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;
export const radius = {
  small: 8,
  control: 8,
  card: 10,
  surface: 20,
  pill: 999,
} as const;
export const sizes = {
  iconSmall: 16,
  icon: 20,
  iconLarge: 24,
  touch: 48,
  contentMax: 640,
} as const;
/** Elevation is reserved for overlays; work surfaces use a quiet separator. */
export const elevation = {
  surface: { elevation: 0, shadowOpacity: 0 },
  overlay: {
    shadowColor: '#15171D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;
export const density = {
  gutter: 16,
  row: 64,
  header: 48,
  overlayMax: 560,
} as const;
export const motion = { feedback: 150, transition: 200 } as const;
export const typography = {
  display: { fontSize: 24, lineHeight: 30, fontWeight: '600' },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  section: { fontSize: 15, lineHeight: 21, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  strong: { fontSize: 15, lineHeight: 21, fontWeight: '500' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  supporting: { fontSize: 13, lineHeight: 19, fontWeight: '400' },
  caption: { fontSize: 12, lineHeight: 17, fontWeight: '400' },
  numeric: { fontVariant: ['tabular-nums'] as TextStyle['fontVariant'] },
} as const;

/** Primitive brand/neutral values feed the semantic palettes below. */
export const color = {
  indigo: '#615CF7',
  indigoPressed: '#5048D8',
  indigoOnDark: '#B0ADFF',
  white: '#FFFFFF',
  ink: '#20232B',
  graphite: '#15171D',
} as const;

/** `border` is decorative; use `controlBorder` for an input's visible outline. */
export const palettes = {
  light: {
    primary: color.indigo,
    primaryPressed: color.indigoPressed,
    primaryTint: '#F0EFFF',
    primaryBorder: '#C6C3FF',
    background: color.white,
    surface: color.white,
    surfaceSoft: '#F4F5F7',
    surfaceRaised: color.white,
    pressed: '#EDEEF2',
    text: color.ink,
    textSecondary: '#545C69',
    textMuted: '#626976',
    border: '#E5E7EC',
    controlBorder: '#7C828F',
    progressTrack: '#E5E7EC',
    progressEnd: color.indigo,
    success: '#16715C',
    warning: '#815000',
    danger: '#B2383E',
    info: '#245BB2',
    onPrimary: color.white,
    onDanger: color.white,
    overlay: 'rgba(15,17,23,0.42)',
    focus: '#5048D8',
  },
  dark: {
    primary: color.indigoOnDark,
    primaryPressed: '#C5C2FF',
    primaryTint: '#2D2B46',
    primaryBorder: '#635E98',
    background: color.graphite,
    surface: '#181B22',
    surfaceSoft: '#22262F',
    surfaceRaised: '#20242D',
    pressed: '#2C313C',
    text: '#F0F1F5',
    textSecondary: '#BDC3CE',
    textMuted: '#A4ACBB',
    border: '#303641',
    controlBorder: '#818B9C',
    progressTrack: '#363D49',
    progressEnd: color.indigoOnDark,
    success: '#80D8BE',
    warning: '#F3CD85',
    danger: '#FF9AA5',
    info: '#A0C4FF',
    onPrimary: '#211E38',
    onDanger: '#28191D',
    overlay: 'rgba(0,0,0,0.64)',
    focus: '#C5C2FF',
  },
} as const;
export type ThemeMode = 'light' | 'dark' | 'system';
export type ThemeColors = { [K in keyof typeof palettes.light]: string };
export function resolveTheme(
  mode: ThemeMode,
  system: ColorSchemeName | null,
): 'light' | 'dark' {
  return mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
}
