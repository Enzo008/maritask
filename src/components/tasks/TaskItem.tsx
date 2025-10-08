/**
 * TaskItem Component
 * Individual task item with swipe actions
 */

import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme, Checkbox } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { format } from 'date-fns';
import { spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import { iconSize } from '@/constants/dimensions';
import type { Task } from '@/types';
import { PriorityBadge } from './PriorityBadge';
import { Card } from '../ui/Card';

export interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onPress?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  showCategory?: boolean;
  categoryName?: string | null;
  categoryColor?: string | null;
  testID?: string;
}

export const TaskItem: React.FC<TaskItemProps> = React.memo(({
  task,
  onToggle,
  onPress,
  showCategory = false,
  categoryName,
  categoryColor,
  testID,
}) => {
  const theme = useTheme();

  const handleToggle = useCallback(() => {
    onToggle(task.id);
  }, [task.id, onToggle]);

  const handlePress = useCallback(() => {
    onPress?.(task.id);
  }, [task.id, onPress]);

  const isCompleted = task.status === 'completed';
  // Overdue if dueDate exists and is past, and task not completed
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !isCompleted;

  const formatCreatedDate = (): string => {
    const date = new Date(task.createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Created today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Created yesterday';
    } else {
      return `Created ${format(date, 'MMM d, yyyy')}`;
    }
  };

  const createdDateText = formatCreatedDate();

  return (
    <Card
      variant="elevated"
      onPress={handlePress}
      style={styles.container}
      {...(testID && { testID })}>
      <View style={styles.content}>
        {/* Priority Indicator */}
        <View
          style={[
            styles.priorityIndicator,
            {
              backgroundColor:
                task.priority === 4
                  ? '#F44336'
                  : task.priority === 3
                  ? '#FF5722'
                  : task.priority === 2
                  ? '#FF9800'
                  : '#4CAF50',
            },
          ]}
        />

        {/* Checkbox */}
        <Checkbox
          status={isCompleted ? 'checked' : 'unchecked'}
          onPress={handleToggle}
          color={theme.colors.primary}
        />

        {/* Task Info */}
        <View style={styles.taskInfo}>
          <Text
            variant="bodyLarge"
            style={[
              styles.title,
              isCompleted && styles.completedText,
              { color: theme.colors.onSurface },
            ]}>
            {task.title}
          </Text>

          {task.description && (
            <Text
              variant="bodySmall"
              numberOfLines={2}
              style={[
                styles.description,
                { color: theme.colors.onSurfaceVariant },
              ]}>
              {task.description}
            </Text>
          )}

          {/* Meta Info */}
          <View style={styles.metaContainer}>
            {showCategory && categoryName && (
              <View style={styles.categoryBadge}>
                <View
                  style={[
                    styles.categoryDot,
                    { backgroundColor: categoryColor || theme.colors.primary },
                  ]}
                />
                <Text
                  variant="labelSmall"
                  style={{ color: theme.colors.onSurfaceVariant }}>
                  {categoryName}
                </Text>
              </View>
            )}

            <View style={styles.dueDateContainer}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={iconSize.xs}
                color={theme.colors.onSurfaceVariant}
              />
              <Text
                variant="labelSmall"
                style={{ color: theme.colors.onSurfaceVariant }}>
                {createdDateText}
              </Text>
            </View>
            
            {isOverdue && (
              <View style={styles.dueDateContainer}>
                <MaterialCommunityIcons
                  name="alert-circle"
                  size={iconSize.xs}
                  color={theme.colors.error}
                />
                <Text
                  variant="labelSmall"
                  style={{ color: theme.colors.error }}>
                  Overdue
                </Text>
              </View>
            )}

            <PriorityBadge priority={task.priority} size="small" />
          </View>
        </View>
      </View>
    </Card>
  );
});

TaskItem.displayName = 'TaskItem';

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  priorityIndicator: {
    width: 4,
    height: '100%',
    borderRadius: 2,
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  taskInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...typography.bodyLarge,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  description: {
    ...typography.bodySmall,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dueDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});

export default TaskItem;
