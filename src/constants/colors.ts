/**
 * Color Palette - Material Design 3.0
 * Following UI design rules for Task Manager App
 */

// Primary Colors (Material Design 3.0)
export const primary = {
  50: '#E3F2FD',
  100: '#BBDEFB',
  200: '#90CAF9',
  300: '#64B5F6',
  400: '#42A5F5',
  500: '#2196F3', // Main brand color
  600: '#1E88E5',
  700: '#1976D2',
  800: '#1565C0',
  900: '#0D47A1',
} as const;

// Secondary Colors
export const secondary = {
  50: '#F3E5F5',
  100: '#E1BEE7',
  200: '#CE93D8',
  300: '#BA68C8',
  400: '#AB47BC',
  500: '#9C27B0',
  600: '#8E24AA',
  700: '#7B1FA2',
  800: '#6A1B9A',
  900: '#4A148C',
} as const;

// Neutral Colors
export const neutral = {
  50: '#FAFAFA',
  100: '#F5F5F5',
  200: '#EEEEEE',
  300: '#E0E0E0',
  400: '#BDBDBD',
  500: '#9E9E9E',
  600: '#757575',
  700: '#616161',
  800: '#424242',
  900: '#212121',
} as const;

// Surface Colors
export const surface = {
  light: '#FFFFFF',
  dark: '#121212',
} as const;

// Background Colors
export const background = {
  light: '#F5F5F5',
  dark: '#000000',
} as const;

// Semantic Colors
export const error = {
  50: '#FFEBEE',
  100: '#FFCDD2',
  500: '#F44336',
  700: '#D32F2F',
  900: '#B71C1C',
} as const;

export const warning = {
  50: '#FFF3E0',
  100: '#FFE0B2',
  500: '#FF9800',
  700: '#F57C00',
  900: '#E65100',
} as const;

export const success = {
  50: '#E8F5E9',
  100: '#C8E6C9',
  500: '#4CAF50',
  700: '#388E3C',
  900: '#1B5E20',
} as const;

export const info = {
  50: '#E3F2FD',
  100: '#BBDEFB',
  200: '#90CAF9',
  300: '#64B5F6',
  400: '#42A5F5',
  500: '#2196F3',
  600: '#1E88E5',
  700: '#1976D2',
  800: '#1565C0',
  900: '#0D47A1',
} as const;

// Task-specific Colors
export const taskPriority = {
  low: '#4CAF50',      // Green
  medium: '#FF9800',   // Orange
  high: '#FF5722',     // Deep Orange
  critical: '#F44336', // Red
} as const;

export const taskStatus = {
  todo: '#9E9E9E',        // Gray
  inProgress: '#2196F3',  // Blue
  completed: '#4CAF50',   // Green
  archived: '#757575',    // Dark Gray
} as const;

// Category Default Colors
export const categoryColors = {
  work: '#FF5722',      // Deep Orange
  personal: '#4CAF50',  // Green
  shopping: '#FF9800',  // Orange
  health: '#E91E63',    // Pink
  finance: '#9C27B0',   // Purple
  education: '#3F51B5', // Indigo
  fitness: '#00BCD4',   // Cyan
  home: '#795548',      // Brown
  social: '#9C27B0',    // Purple
  travel: '#009688',    // Teal
} as const;

// Text Colors
export const text = {
  light: {
    primary: 'rgba(0, 0, 0, 0.87)',
    secondary: 'rgba(0, 0, 0, 0.60)',
    disabled: 'rgba(0, 0, 0, 0.38)',
    hint: 'rgba(0, 0, 0, 0.38)',
  },
  dark: {
    primary: 'rgba(255, 255, 255, 0.87)',
    secondary: 'rgba(255, 255, 255, 0.60)',
    disabled: 'rgba(255, 255, 255, 0.38)',
    hint: 'rgba(255, 255, 255, 0.38)',
  },
} as const;

// Overlay Colors
export const overlay = {
  light: 'rgba(0, 0, 0, 0.5)',
  dark: 'rgba(0, 0, 0, 0.7)',
} as const;

// Divider Colors
export const divider = {
  light: 'rgba(0, 0, 0, 0.12)',
  dark: 'rgba(255, 255, 255, 0.12)',
} as const;

// Export all colors as a single object
export const colors = {
  primary,
  secondary,
  neutral,
  surface,
  background,
  error,
  warning,
  success,
  info,
  taskPriority,
  taskStatus,
  categoryColors,
  text,
  overlay,
  divider,
} as const;

export default colors;
