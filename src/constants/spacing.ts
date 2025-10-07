/**
 * Spacing System - 8pt Grid
 * Following UI design rules for Task Manager App
 */

// Base spacing unit (8pt grid)
export const spacing = {
  xs: 4,    // 0.25rem
  sm: 8,    // 0.5rem
  md: 16,   // 1rem
  lg: 24,   // 1.5rem
  xl: 32,   // 2rem
  xxl: 48,  // 3rem
  xxxl: 64, // 4rem
} as const;

// Layout specific spacing
export const layout = {
  screenPadding: spacing.md,
  cardPadding: spacing.md,
  itemSpacing: spacing.sm,
  sectionSpacing: spacing.lg,
  headerHeight: 56,
  tabBarHeight: 56,
  fabSize: 56,
  fabMargin: spacing.md,
} as const;

// Component specific spacing
export const component = {
  // Button spacing
  buttonPaddingHorizontal: {
    small: spacing.md,
    medium: 20,
    large: spacing.lg,
  },
  buttonHeight: {
    small: 32,
    medium: 40,
    large: 48,
  },
  
  // Input spacing
  inputPaddingHorizontal: spacing.md,
  inputPaddingVertical: spacing.sm,
  inputHeight: 48,
  
  // Card spacing
  cardBorderRadius: 8,
  cardElevation: 2,
  
  // List item spacing
  listItemMinHeight: 48,
  listItemPaddingHorizontal: spacing.md,
  listItemPaddingVertical: spacing.sm,
  
  // Task item spacing
  taskItemMinHeight: 72,
  taskItemPaddingHorizontal: spacing.md,
  taskItemPaddingVertical: spacing.sm,
  priorityIndicatorWidth: 4,
  
  // Calendar spacing
  calendarHeaderHeight: 56,
  calendarDayItemSize: 40,
  calendarWeekRowHeight: 48,
  calendarMonthHeaderHeight: 40,
  
  // Modal spacing
  modalBorderRadius: 16,
  modalPadding: spacing.lg,
  
  // Bottom sheet spacing
  bottomSheetBorderRadius: 16,
  bottomSheetHandleWidth: 40,
  bottomSheetHandleHeight: 4,
} as const;

// Touch target sizes (Accessibility)
export const touchTarget = {
  minimum: 44,  // iOS HIG minimum
  recommended: 48, // Material Design recommended
  large: 56,    // For primary actions
} as const;

// Border radius
export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

// Shadow/Elevation
export const elevation = {
  none: 0,
  low: 2,
  medium: 4,
  high: 8,
  highest: 16,
} as const;

// Export all spacing values
export const spacingSystem = {
  spacing,
  layout,
  component,
  touchTarget,
  borderRadius,
  elevation,
} as const;

export default spacingSystem;
