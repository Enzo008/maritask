/**
 * LoadingSpinner Component
 * Reusable loading indicator
 */

import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { ActivityIndicator, Text, useTheme } from 'react-native-paper';
import { spacing } from '@/constants/spacing';

type SpinnerSize = 'small' | 'large';

export interface LoadingSpinnerProps {
  size?: SpinnerSize;
  message?: string;
  fullScreen?: boolean;
  color?: string;
  style?: ViewStyle;
  testID?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  message,
  fullScreen = false,
  color,
  style,
  testID,
}) => {
  const theme = useTheme();

  const spinnerColor = color || theme.colors.primary;

  const containerStyle: ViewStyle = fullScreen
    ? styles.fullScreenContainer
    : styles.container;

  return (
    <View
      style={[
        containerStyle,
        { backgroundColor: fullScreen ? theme.colors.background : 'transparent' },
        style,
      ]}
      testID={testID}>
      <ActivityIndicator
        size={size}
        color={spinnerColor}
        animating={true}
      />
      {message && (
        <Text
          variant="bodyMedium"
          style={[styles.message, { color: theme.colors.onSurfaceVariant }]}>
          {message}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  fullScreenContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    marginTop: spacing.md,
    textAlign: 'center',
  },
});

export default LoadingSpinner;
