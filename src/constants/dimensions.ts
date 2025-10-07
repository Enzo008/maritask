/**
 * Dimensions and Layout Constants
 * Following UI design rules for Task Manager App
 */

import { Dimensions, Platform } from 'react-native';

// Screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const screen = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
} as const;

// Breakpoints for responsive design
export const breakpoints = {
  small: 320,   // Small phones
  medium: 375,  // Standard phones
  large: 414,   // Large phones
  tablet: 768,  // Tablets
  desktop: 1024, // Desktop/Web
} as const;

// Platform specific values
export const platformSpecific = {
  isIOS: Platform.OS === 'ios',
  isAndroid: Platform.OS === 'android',
  isWeb: Platform.OS === 'web',
  
  // Status bar height (approximate, use SafeAreaView for accurate values)
  statusBarHeight: Platform.select({
    ios: 44,
    android: 24,
    default: 0,
  }),
  
  // Bottom safe area (for devices with home indicator)
  bottomSafeArea: Platform.select({
    ios: 34,
    android: 0,
    default: 0,
  }),
} as const;

// Icon sizes
export const iconSize = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 48,
} as const;

// Avatar sizes
export const avatarSize = {
  small: 32,
  medium: 40,
  large: 56,
  xlarge: 72,
} as const;

// Badge sizes
export const badgeSize = {
  small: 16,
  medium: 20,
  large: 24,
} as const;

// Animation durations (in milliseconds)
export const animationDuration = {
  quick: 150,
  standard: 250,
  long: 400,
  extraLong: 600,
} as const;

// Z-index layers
export const zIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  fixed: 1200,
  modalBackdrop: 1300,
  modal: 1400,
  popover: 1500,
  tooltip: 1600,
} as const;

// Opacity values
export const opacity = {
  disabled: 0.38,
  pressed: 0.7,
  hover: 0.8,
  overlay: 0.5,
  overlayDark: 0.7,
} as const;

// Export all dimensions
export const dimensions = {
  screen,
  breakpoints,
  platformSpecific,
  iconSize,
  avatarSize,
  badgeSize,
  animationDuration,
  zIndex,
  opacity,
} as const;

export default dimensions;
