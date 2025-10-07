/**
 * StatusBadge Component
 * Display task status with color coding
 */

import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { taskStatus } from '@/constants/colors';
import { spacing, borderRadius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { TaskStatus } from '@/types';
import { STATUS_LABELS } from '@/types';

export interface StatusBadgeProps {
  status: TaskStatus;
  size?: 'small' | 'medium';
  style?: ViewStyle;
  testID?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'medium',
  style,
  testID,
}) => {
  const getStatusColor = (): string => {
    switch (status) {
      case 'todo':
        return taskStatus.todo;
      case 'in_progress':
        return taskStatus.inProgress;
      case 'completed':
        return taskStatus.completed;
      case 'archived':
        return taskStatus.archived;
      default:
        return taskStatus.todo;
    }
  };

  const statusColor = getStatusColor();
  const label = STATUS_LABELS[status];

  const badgeStyle: ViewStyle = {
    backgroundColor: `${statusColor}15`, // 15% opacity
    borderColor: statusColor,
    borderWidth: 1,
    borderRadius: borderRadius.xs,
    paddingHorizontal: size === 'small' ? spacing.xs : spacing.sm,
    paddingVertical: size === 'small' ? 2 : spacing.xs,
  };

  const textStyle = {
    ...typography.labelSmall,
    fontSize: size === 'small' ? 10 : 11,
    color: statusColor,
    fontWeight: '600' as const,
  };

  return (
    <View style={[badgeStyle, style]} testID={testID}>
      <Text style={textStyle}>{label}</Text>
    </View>
  );
};

export default StatusBadge;
