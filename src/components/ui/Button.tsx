/**
 * Button Component
 * Reusable button with variants following Material Design 3.0
 */

import React from 'react';
import { StyleSheet, Pressable, ViewStyle, TextStyle } from 'react-native';
import { Text, useTheme, ActivityIndicator } from 'react-native-paper';
import { spacing, borderRadius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

type ButtonVariant = 'filled' | 'outlined' | 'text' | 'elevated';
type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps {
  children: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  textStyle?: TextStyle;
  testID?: string;
  accessibilityLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onPress,
  variant = 'filled',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  testID,
  accessibilityLabel,
}) => {
  const theme = useTheme();

  const isDisabled = disabled || loading;

  // Size configurations
  const sizeConfig = {
    small: {
      height: 32,
      paddingHorizontal: spacing.md,
      fontSize: 12,
    },
    medium: {
      height: 40,
      paddingHorizontal: 20,
      fontSize: 14,
    },
    large: {
      height: 48,
      paddingHorizontal: spacing.lg,
      fontSize: 16,
    },
  };

  // Variant styles
  const getVariantStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      height: sizeConfig[size].height,
      paddingHorizontal: sizeConfig[size].paddingHorizontal,
      borderRadius: borderRadius.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
    };

    switch (variant) {
      case 'filled':
        return {
          ...baseStyle,
          backgroundColor: isDisabled
            ? theme.colors.surfaceDisabled
            : theme.colors.primary,
        };
      case 'outlined':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: isDisabled
            ? theme.colors.outline
            : theme.colors.primary,
        };
      case 'text':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
        };
      case 'elevated':
        return {
          ...baseStyle,
          backgroundColor: isDisabled
            ? theme.colors.surfaceDisabled
            : theme.colors.surface,
          elevation: isDisabled ? 0 : 2,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        };
      default:
        return baseStyle;
    }
  };

  // Text color based on variant
  const getTextColor = (): string => {
    if (isDisabled) {
      return theme.colors.onSurfaceDisabled;
    }

    switch (variant) {
      case 'filled':
        return theme.colors.onPrimary;
      case 'outlined':
      case 'text':
        return theme.colors.primary;
      case 'elevated':
        return theme.colors.onSurface;
      default:
        return theme.colors.onPrimary;
    }
  };

  const buttonStyle: ViewStyle = {
    ...getVariantStyle(),
    ...(fullWidth && { width: '100%' }),
    opacity: isDisabled && !loading ? 0.6 : 1,
  };

  const textStyles: TextStyle = {
    ...typography.labelLarge,
    fontSize: sizeConfig[size].fontSize,
    color: getTextColor(),
    fontWeight: '500',
  };

  return (
    <Pressable
      style={({ pressed }) => [
        buttonStyle,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || children}
      accessibilityState={{ disabled: isDisabled }}>
      {loading ? (
        <ActivityIndicator size="small" color={getTextColor()} />
      ) : (
        <>
          {icon && iconPosition === 'left' && icon}
          <Text style={[textStyles, textStyle]}>{children}</Text>
          {icon && iconPosition === 'right' && icon}
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
});

export default Button;
