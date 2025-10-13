/**
 * StatusBadge Component
 * Display task status with color coding
 */

import { taskStatus } from '@/constants/colors';
import { borderRadius, spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { TaskStatus } from '@/types';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { View, ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';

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
  const { t } = useTranslation('tasks');
  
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

  const getStatusLabel = (): string => {
    switch (status) {
      case 'todo':
        return t('status.todo');
      case 'in_progress':
        return t('status.in_progress');
      case 'completed':
        return t('status.completed');
      case 'archived':
        return t('status.archived');
      default:
        return t('status.todo');
    }
  };

  const statusColor = getStatusColor();
  const label = getStatusLabel();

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
