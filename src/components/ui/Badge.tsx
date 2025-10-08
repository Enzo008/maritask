/**
 * Badge Component
 * Notification badge with count
 */

import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

export interface BadgeProps {
  count: number;
  maxCount?: number;
  size?: 'small' | 'medium' | 'large';
  color?: string;
  style?: ViewStyle;
  visible?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  count,
  maxCount = 99,
  size = 'medium',
  color,
  style,
  visible = true,
}) => {
  const theme = useTheme();

  if (!visible || count <= 0) {
    return null;
  }

  const displayCount = count > maxCount ? `${maxCount}+` : count.toString();
  const backgroundColor = color || theme.colors.error;

  const sizeStyles = {
    small: styles.small,
    medium: styles.medium,
    large: styles.large,
  };

  const textSizeStyles = {
    small: styles.textSmall,
    medium: styles.textMedium,
    large: styles.textLarge,
  };

  return (
    <View
      style={[
        styles.container,
        sizeStyles[size],
        { backgroundColor },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          textSizeStyles[size],
          { color: theme.colors.onError },
        ]}
      >
        {displayCount}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 20,
    paddingHorizontal: 4,
  },
  small: {
    height: 16,
    minWidth: 16,
    borderRadius: 8,
  },
  medium: {
    height: 20,
    minWidth: 20,
    borderRadius: 10,
  },
  large: {
    height: 24,
    minWidth: 24,
    borderRadius: 12,
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  textSmall: {
    fontSize: 10,
  },
  textMedium: {
    fontSize: 12,
  },
  textLarge: {
    fontSize: 14,
  },
});

export default Badge;
