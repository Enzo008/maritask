/**
 * Card Component
 * Reusable card container with elevation
 */

import React from 'react';
import { StyleSheet, View, ViewStyle, Pressable } from 'react-native';
import { useTheme } from 'react-native-paper';
import { spacing, borderRadius, elevation } from '@/constants/spacing';

type CardVariant = 'elevated' | 'outlined' | 'filled';

export interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  testID?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  onPress,
  onLongPress,
  disabled = false,
  style,
  contentStyle,
  testID,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const theme = useTheme();

  const getVariantStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      backgroundColor: theme.colors.surface,
      borderRadius: borderRadius.md,
      padding: spacing.md,
    };

    switch (variant) {
      case 'elevated':
        return {
          ...baseStyle,
          elevation: elevation.low,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        };
      case 'outlined':
        return {
          ...baseStyle,
          borderWidth: 1,
          borderColor: theme.colors.outlineVariant,
        };
      case 'filled':
        return {
          ...baseStyle,
          backgroundColor: theme.colors.surfaceVariant,
        };
      default:
        return baseStyle;
    }
  };

  const cardStyle: ViewStyle = {
    ...getVariantStyle(),
    ...style,
  };

  const isInteractive = !!(onPress || onLongPress);

  if (isInteractive) {
    return (
      <Pressable
        style={({ pressed }) => [
          cardStyle,
          pressed && !disabled && styles.pressed,
        ]}
        onPress={onPress}
        onLongPress={onLongPress}
        disabled={disabled}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled }}>
        <View style={contentStyle}>{children}</View>
      </Pressable>
    );
  }

  return (
    <View style={cardStyle} testID={testID}>
      <View style={contentStyle}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
});

export default Card;
