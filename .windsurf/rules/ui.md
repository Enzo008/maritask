---
trigger: always_on
---

# UI Design Rules - Task Manager App

## Design System Foundation

### Color Palette
```typescript
// Primary Colors (Material Design 3.0)
export const colors = {
  primary: {
    50: '#E3F2FD',
    100: '#BBDEFB', 
    500: '#2196F3', // Main brand color
    600: '#1E88E5',
    700: '#1976D2',
    900: '#0D47A1'
  },
  secondary: {
    50: '#F3E5F5',
    500: '#9C27B0',
    700: '#7B1FA2'
  },
  surface: {
    light: '#FFFFFF',
    dark: '#121212'
  },
  background: {
    light: '#F5F5F5',
    dark: '#000000'
  },
  error: '#F44336',
  warning: '#FF9800',
  success: '#4CAF50',
  info: '#2196F3'
};

// Semantic Colors
export const taskColors = {
  priority: {
    low: '#4CAF50',      // Green
    medium: '#FF9800',   // Orange  
    high: '#FF5722',     // Deep Orange
    critical: '#F44336'  // Red
  },
  status: {
    todo: '#9E9E9E',        // Gray
    inProgress: '#2196F3',  // Blue
    completed: '#4CAF50',   // Green
    archived: '#757575'     // Dark Gray
  },
  categories: {
    work: '#FF5722',      // Deep Orange
    personal: '#4CAF50',  // Green
    shopping: '#FF9800',  // Orange
    health: '#E91E63',    // Pink
    finance: '#9C27B0'    // Purple
  }
};
```

### Typography Scale
```typescript
export const typography = {
  // Display (Largest text, short/important phrases)
  displayLarge: { fontSize: 57, lineHeight: 64, fontWeight: '400' },
  displayMedium: { fontSize: 45, lineHeight: 52, fontWeight: '400' },
  displaySmall: { fontSize: 36, lineHeight: 44, fontWeight: '400' },
  
  // Headlines (High-emphasis text for short phrases)
  headlineLarge: { fontSize: 32, lineHeight: 40, fontWeight: '400' },
  headlineMedium: { fontSize: 28, lineHeight: 36, fontWeight: '400' },
  headlineSmall: { fontSize: 24, lineHeight: 32, fontWeight: '400' },
  
  // Titles (Medium-emphasis text for longer phrases)
  titleLarge: { fontSize: 22, lineHeight: 28, fontWeight: '500' },
  titleMedium: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  titleSmall: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  
  // Body (Most common text in the app)
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  bodySmall: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
  
  // Labels (Text for components like buttons)
  labelLarge: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  labelMedium: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  labelSmall: { fontSize: 11, lineHeight: 16, fontWeight: '500' }
};
```

### Spacing System (8pt Grid)
```typescript
export const spacing = {
  xs: 4,    // 0.25rem
  sm: 8,    // 0.5rem  
  md: 16,   // 1rem
  lg: 24,   // 1.5rem
  xl: 32,   // 2rem
  xxl: 48,  // 3rem
  xxxl: 64, // 4rem
};

export const layout = {
  screenPadding: spacing.md,
  cardPadding: spacing.md,
  itemSpacing: spacing.sm,
  sectionSpacing: spacing.lg
};
```

### Component Specifications

#### Task Item Card
```typescript
// Minimum touch target: 44x44pt (iOS HIG)
export const TaskItemSpec = {
  minHeight: 72,
  paddingHorizontal: spacing.md,
  paddingVertical: spacing.sm,
  borderRadius: 8,
  elevation: 2, // Android shadow
  shadowOffset: { width: 0, height: 2 }, // iOS shadow
  shadowOpacity: 0.1,
  shadowRadius: 4,
  
  // Priority indicator
  priorityIndicatorWidth: 4,
  
  // Content hierarchy
  titleStyle: typography.bodyLarge,
  descriptionStyle: typography.bodySmall,
  metaStyle: typography.labelSmall,
  
  // Interactive states
  pressOpacity: 0.7,
  activeScale: 0.98
};
```

#### Calendar View
```typescript
export const CalendarSpec = {
  headerHeight: 56,
  dayItemSize: 40,
  weekRowHeight: 48,
  monthHeaderHeight: 40,
  
  // Day states
  dayStyles: {
    today: {
      backgroundColor: colors.primary[500],
      color: '#FFFFFF'
    },
    selected: {
      backgroundColor: colors.primary[100],
      color: colors.primary[700]
    },
    withTasks: {
      backgroundColor: colors.primary[50],
      borderColor: colors.primary[300]
    }
  }
};
```

#### Button System
```typescript
export const ButtonSpec = {
  // Size variants
  small: { height: 32, paddingHorizontal: 16, fontSize: 12 },
  medium: { height: 40, paddingHorizontal: 20, fontSize: 14 },
  large: { height: 48, paddingHorizontal: 24, fontSize: 16 },
  
  // Style variants
  filled: {
    backgroundColor: colors.primary[500],
    color: '#FFFFFF'
  },
  outlined: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary[500],
    color: colors.primary[500]
  },
  text: {
    backgroundColor: 'transparent',
    color: colors.primary[500]
  },
  
  // States
  disabled: { opacity: 0.38 },
  pressed: { opacity: 0.8 }
};
```

## Layout Guidelines

### Screen Structure
```typescript
// Standard screen layout
const ScreenLayout = {
  header: {
    height: 56, // Standard Material Design app bar height
    paddingHorizontal: spacing.md,
    elevation: 4
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm
  },
  fab: {
    position: 'absolute',
    bottom: spacing.md,
    right: spacing.md,
    size: 56
  }
};
```

### List Item Patterns
- **Single Line**: 48dp minimum height, 72dp with meta info
- **Two Line**: 64dp minimum height  
- **Three Line**: 88dp minimum height
- **Avatar/Icon**: 40dp standard size, 56dp for large variant
- **Action Items**: 48dp minimum touch target

### Navigation Patterns
- **Tab Bar**: 56dp height, centered icons with labels
- **Top Navigation**: 56dp height, left-aligned title
- **Bottom Sheet**: 16dp corner radius, swipe indicator
- **Modal**: Full-screen overlay, slide up animation

## Accessibility Rules

### Touch Targets
- **Minimum Size**: 44x44 points (iOS), 48x48dp (Android)
- **Spacing**: 8pt minimum between adjacent touch targets
- **Context**: Larger targets for primary actions (56x56)

### Color Contrast
- **Normal Text**: 4.5:1 minimum contrast ratio
- **Large Text**: 3:1 minimum contrast ratio  
- **UI Components**: 3:1 minimum contrast ratio
- **Test Tools**: Use built-in accessibility inspector

### Text Scaling
- **Support Dynamic Type**: iOS and Android font scaling
- **Test Range**: 50% to 200% of standard size
- **Line Height**: Maintain appropriate leading at all sizes

## Animation & Micro-interactions

### Timing Functions
```typescript
export const animations = {
  // Material Design easing curves
  standard: 'cubic-bezier(0.4, 0.0, 0.2, 1)', // 250ms
  decelerate: 'cubic-bezier(0.0, 0.0, 0.2, 1)', // 200ms 
  accelerate: 'cubic-bezier(0.4, 0.0, 1, 1)', // 150ms
  
  // React Native Reanimated equivalents
  springConfig: {
    damping: 15,
    stiffness: 150,
    restSpeedThreshold: 0.001,
    restDisplacementThreshold: 0.001
  },
  
  // Durations
  quick: 150,
  standard: 250,
  long: 400
};
```

### Common Animations
- **Screen Transitions**: 250ms slide with spring physics
- **List Item Actions**: 150ms scale and opacity changes
- **Modal Appearance**: 300ms slide up with bounce
- **Loading States**: Skeleton shimmer animation
- **Success Feedback**: 200ms scale bounce + color change

## Dark Mode Implementation

### Theme Structure
```typescript
export const lightTheme = {
  colors: {
    primary: colors.primary[500],
    onPrimary: '#FFFFFF',
    surface: '#FFFFFF',
    onSurface: '#000000',
    background: '#F5F5F5',
    onBackground: '#000000',
    ...
  }
};

export const darkTheme = {
  colors: {
    primary: colors.primary[200],
    onPrimary: '#000000', 
    surface: '#1E1E1E',
    onSurface: '#FFFFFF',
    background: '#121212',
    onBackground: '#FFFFFF',
    ...
  }
};
```

### Dark Mode Guidelines
- **Surface Elevation**: Use subtle color changes, not shadows
- **Primary Colors**: Use lighter variants in dark mode
- **Text Contrast**: Ensure readability on dark surfaces
- **System Respect**: Follow system appearance preference

## Component Library Standards

### Component Architecture
```typescript
interface ComponentProps {
  // Always include these base props
  style?: ViewStyle | TextStyle;
  testID?: string;
  accessible?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: string;
}

// Example component pattern
export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onLongPress,
  style,
  ...accessibilityProps
}) => {
  return (
    <Pressable
      style={[styles.container, style]}
      onPress={onPress}
      onLongPress={onLongPress}
      {...accessibilityProps}
    >
      {/* Component content */}
    </Pressable>
  );
};
```

### Style Organization
```typescript
// Co-located styles with components
const styles = StyleSheet.create({
  container: {
    // Layout first
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    
    // Visual properties
    backgroundColor: colors.surface.light,
    borderRadius: 8,
    
    // Shadows/elevation
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
});
```

## Performance Considerations

### Image Optimization
- **Format**: WebP for better compression, PNG fallback
- **Sizing**: Provide multiple resolutions (@2x, @3x)
- **Lazy Loading**: Use lazy loading for long lists
- **Caching**: Implement proper caching strategy

### List Performance  
- **FlatList**: Use for long, uniform lists
- **FlashList**: Use for complex list items
- **getItemLayout**: Provide when item heights are known
- **removeClippedSubviews**: Enable for very long lists

### Animation Performance
- **useNativeDriver**: Always use native driver when possible
- **Worklets**: Use Reanimated worklets for complex animations
- **Layout Animations**: Use sparingly, prefer transform animations
- **Avoid**: Animating layout-changing properties frequently