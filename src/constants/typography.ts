/**
 * Typography Scale - Material Design 3.0
 * Following UI design rules for Task Manager App
 */

import { TextStyle } from 'react-native';

// Display (Largest text, short/important phrases)
export const displayLarge: TextStyle = {
  fontSize: 57,
  lineHeight: 64,
  fontWeight: '400',
  letterSpacing: -0.25,
};

export const displayMedium: TextStyle = {
  fontSize: 45,
  lineHeight: 52,
  fontWeight: '400',
  letterSpacing: 0,
};

export const displaySmall: TextStyle = {
  fontSize: 36,
  lineHeight: 44,
  fontWeight: '400',
  letterSpacing: 0,
};

// Headlines (High-emphasis text for short phrases)
export const headlineLarge: TextStyle = {
  fontSize: 32,
  lineHeight: 40,
  fontWeight: '400',
  letterSpacing: 0,
};

export const headlineMedium: TextStyle = {
  fontSize: 28,
  lineHeight: 36,
  fontWeight: '400',
  letterSpacing: 0,
};

export const headlineSmall: TextStyle = {
  fontSize: 24,
  lineHeight: 32,
  fontWeight: '400',
  letterSpacing: 0,
};

// Titles (Medium-emphasis text for longer phrases)
export const titleLarge: TextStyle = {
  fontSize: 22,
  lineHeight: 28,
  fontWeight: '500',
  letterSpacing: 0,
};

export const titleMedium: TextStyle = {
  fontSize: 16,
  lineHeight: 24,
  fontWeight: '500',
  letterSpacing: 0.15,
};

export const titleSmall: TextStyle = {
  fontSize: 14,
  lineHeight: 20,
  fontWeight: '500',
  letterSpacing: 0.1,
};

// Body (Most common text in the app)
export const bodyLarge: TextStyle = {
  fontSize: 16,
  lineHeight: 24,
  fontWeight: '400',
  letterSpacing: 0.5,
};

export const bodyMedium: TextStyle = {
  fontSize: 14,
  lineHeight: 20,
  fontWeight: '400',
  letterSpacing: 0.25,
};

export const bodySmall: TextStyle = {
  fontSize: 12,
  lineHeight: 16,
  fontWeight: '400',
  letterSpacing: 0.4,
};

// Labels (Text for components like buttons)
export const labelLarge: TextStyle = {
  fontSize: 14,
  lineHeight: 20,
  fontWeight: '500',
  letterSpacing: 0.1,
};

export const labelMedium: TextStyle = {
  fontSize: 12,
  lineHeight: 16,
  fontWeight: '500',
  letterSpacing: 0.5,
};

export const labelSmall: TextStyle = {
  fontSize: 11,
  lineHeight: 16,
  fontWeight: '500',
  letterSpacing: 0.5,
};

// Export all typography styles
export const typography = {
  displayLarge,
  displayMedium,
  displaySmall,
  headlineLarge,
  headlineMedium,
  headlineSmall,
  titleLarge,
  titleMedium,
  titleSmall,
  bodyLarge,
  bodyMedium,
  bodySmall,
  labelLarge,
  labelMedium,
  labelSmall,
} as const;

export default typography;
