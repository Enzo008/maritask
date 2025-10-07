/**
 * ErrorMessage Component
 * Display error messages with retry option
 */

import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { spacing } from '@/constants/spacing';
import { iconSize } from '@/constants/dimensions';
import Button from './Button';

export interface ErrorMessageProps {
  message: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  style?: ViewStyle;
  testID?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  description,
  onRetry,
  retryLabel = 'Retry',
  style,
  testID,
}) => {
  const theme = useTheme();

  return (
    <View style={[styles.container, style]} testID={testID}>
      <MaterialCommunityIcons
        name="alert-circle"
        size={iconSize.xl}
        color={theme.colors.error}
        style={styles.icon}
      />
      <Text
        variant="titleMedium"
        style={[styles.message, { color: theme.colors.error }]}>
        {message}
      </Text>
      {description && (
        <Text
          variant="bodyMedium"
          style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>
          {description}
        </Text>
      )}
      {onRetry && (
        <Button
          onPress={onRetry}
          variant="outlined"
          style={styles.button}>
          {retryLabel}
        </Button>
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
  icon: {
    marginBottom: spacing.md,
  },
  message: {
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  button: {
    marginTop: spacing.sm,
  },
});

export default ErrorMessage;
