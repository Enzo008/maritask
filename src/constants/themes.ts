/**
 * Theme Configuration for React Native Paper
 * Following UI design rules for Task Manager App
 */

import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import type { MD3Theme } from 'react-native-paper';
import { colors } from './colors';

// Light Theme
export const lightTheme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary[500],
    primaryContainer: colors.primary[100],
    secondary: colors.secondary[500],
    secondaryContainer: colors.secondary[100],
    tertiary: colors.info[500],
    tertiaryContainer: colors.info[100],
    surface: colors.surface.light,
    surfaceVariant: colors.neutral[100],
    surfaceDisabled: colors.neutral[200],
    background: colors.background.light,
    error: colors.error[500],
    errorContainer: colors.error[100],
    onPrimary: '#FFFFFF',
    onPrimaryContainer: colors.primary[900],
    onSecondary: '#FFFFFF',
    onSecondaryContainer: colors.secondary[900],
    onTertiary: '#FFFFFF',
    onTertiaryContainer: colors.info[900],
    onSurface: colors.text.light.primary,
    onSurfaceVariant: colors.text.light.secondary,
    onSurfaceDisabled: colors.text.light.disabled,
    onError: '#FFFFFF',
    onErrorContainer: colors.error[900],
    onBackground: colors.text.light.primary,
    outline: colors.neutral[400],
    outlineVariant: colors.neutral[300],
    inverseSurface: colors.neutral[800],
    inverseOnSurface: colors.neutral[50],
    inversePrimary: colors.primary[200],
    shadow: '#000000',
    scrim: colors.overlay.light,
    backdrop: colors.overlay.light,
    elevation: {
      level0: 'transparent',
      level1: colors.neutral[50],
      level2: colors.neutral[100],
      level3: colors.neutral[200],
      level4: colors.neutral[200],
      level5: colors.neutral[300],
    },
  },
};

// Dark Theme
export const darkTheme: MD3Theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: colors.primary[200],
    primaryContainer: colors.primary[700],
    secondary: colors.secondary[200],
    secondaryContainer: colors.secondary[700],
    tertiary: colors.info[200],
    tertiaryContainer: colors.info[700],
    surface: colors.surface.dark,
    surfaceVariant: colors.neutral[800],
    surfaceDisabled: colors.neutral[700],
    background: colors.background.dark,
    error: colors.error[500],
    errorContainer: colors.error[700],
    onPrimary: colors.primary[900],
    onPrimaryContainer: colors.primary[100],
    onSecondary: colors.secondary[900],
    onSecondaryContainer: colors.secondary[100],
    onTertiary: colors.info[900],
    onTertiaryContainer: colors.info[100],
    onSurface: colors.text.dark.primary,
    onSurfaceVariant: colors.text.dark.secondary,
    onSurfaceDisabled: colors.text.dark.disabled,
    onError: colors.error[900],
    onErrorContainer: colors.error[100],
    onBackground: colors.text.dark.primary,
    outline: colors.neutral[600],
    outlineVariant: colors.neutral[700],
    inverseSurface: colors.neutral[100],
    inverseOnSurface: colors.neutral[900],
    inversePrimary: colors.primary[500],
    shadow: '#000000',
    scrim: colors.overlay.dark,
    backdrop: colors.overlay.dark,
    elevation: {
      level0: 'transparent',
      level1: '#1E1E1E',
      level2: '#232323',
      level3: '#282828',
      level4: '#2C2C2C',
      level5: '#313131',
    },
  },
};

// Theme type for app-wide usage
export type AppTheme = MD3Theme;

// Export themes
export const themes = {
  light: lightTheme,
  dark: darkTheme,
} as const;

// Default theme export (light theme by default)
export const theme = lightTheme;

export default themes;
