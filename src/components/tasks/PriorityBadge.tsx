/**
 * PriorityBadge Component
 * Display task priority with color coding
 */

import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { taskPriority } from '@/constants/colors';
import { spacing, borderRadius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { TaskPriority } from '@/types';
import { PRIORITY_LABELS } from '@/types';

export interface PriorityBadgeProps {
  priority: TaskPriority;
  size?: 'small' | 'medium';
  style?: ViewStyle;
  testID?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  size = 'medium',
  style,
  testID,
}) => {
  const getPriorityColor = (): string => {
    switch (priority) {
      case 1:
        return taskPriority.low;
      case 2:
        return taskPriority.medium;
      case 3:
        return taskPriority.high;
      case 4:
        return taskPriority.critical;
      default:
        return taskPriority.medium;
    }
  };

  const priorityColor = getPriorityColor();
  const label = PRIORITY_LABELS[priority];

  const badgeStyle: ViewStyle = {
    backgroundColor: `${priorityColor}15`, // 15% opacity
    borderColor: priorityColor,
    borderWidth: 1,
    borderRadius: borderRadius.xs,
    paddingHorizontal: size === 'small' ? spacing.xs : spacing.sm,
    paddingVertical: size === 'small' ? 2 : spacing.xs,
  };

  const textStyle = {
    ...typography.labelSmall,
    fontSize: size === 'small' ? 10 : 11,
    color: priorityColor,
    fontWeight: '600' as const,
  };

  return (
    <View style={[badgeStyle, style]} testID={testID}>
      <Text style={textStyle}>{label}</Text>
    </View>
  );
};

export default PriorityBadge;
