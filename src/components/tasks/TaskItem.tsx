/**
 * TaskItem Component
 * Individual task item with swipe actions
 */

import { iconSize } from '@/constants/dimensions';
import { spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { Task } from '@/types';
import { formatDateForDisplay, formatTime, fromUTC } from '@/utils/dateUtils';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Animated, StyleSheet, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Checkbox, Text, useTheme } from 'react-native-paper';
import { FadeInScale } from '../ui/Animated';
import { Card } from '../ui/Card';
import { PriorityBadge } from './PriorityBadge';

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
  onDelete,
  showCategory = false,
  categoryName,
  categoryColor,
  testID,
}) => {
  const { t } = useTranslation(['tasks', 'common']);
  const theme = useTheme();
  const swipeableRef = useRef<Swipeable>(null);

  const handleToggle = useCallback(() => {
    // Haptic feedback (optional, may not work in Expo Go)
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {
        // Ignore haptic errors in Expo Go
      });
    } catch (error) {
      // Haptics not available
    }

    // Toggle task
    onToggle(task.id);

    // Close swipeable immediately for fluid UX
    swipeableRef.current?.close();
  }, [task.id, onToggle]);

  const handlePress = useCallback(() => {
    onPress?.(task.id);
  }, [task.id, onPress]);

  const isCompleted = task.status === 'completed';

  // Check if task is overdue (startDate + startTime is in the past and not completed)
  const isOverdue = (() => {
    if (isCompleted) return false;
    if (!task.startDate) return false;

    const now = new Date();

    // Parse date as local date (YYYY-MM-DD)
    const [year, month, day] = task.startDate.split('-').map(Number);
    const scheduledDate = new Date(year, month - 1, day);

    // If there's a time, check exact datetime
    if (task.startTime) {
      const [hours, minutes] = task.startTime.split(':').map(Number);
      scheduledDate.setHours(hours, minutes, 0, 0);
      return scheduledDate < now;
    }

    // If no time, only overdue if date is in the past (not today)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    scheduledDate.setHours(0, 0, 0, 0);

    return scheduledDate < today;
  })();

  // Convert UTC date from DB to local timezone for display
  const localStartDate = fromUTC(task.startDate);
  const startDateText = formatDateForDisplay(localStartDate);

  // Format time for display (12-hour format with AM/PM)
  const timeText = formatTime(task.startTime);

  // Render right swipe actions (complete)
  const renderRightActions = useCallback(
    (_progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
      const scale = dragX.interpolate({
        inputRange: [0, 80],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      });

      return (
        <View style={styles.rightAction}>
          <Animated.View style={[styles.actionButton, styles.completeButton, { transform: [{ scale }] }]}>
            <MaterialCommunityIcons
              name={isCompleted ? 'undo' : 'check'}
              size={iconSize.md}
              color="#fff"
            />
            <Text style={styles.actionText}>
              {isCompleted ? t('tasks:actions.undo') : t('tasks:actions.complete')}
            </Text>
          </Animated.View>
        </View>
      );
    },
    [isCompleted]
  );

  // Render left swipe actions (delete)
  const renderLeftActions = useCallback(
    (_progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
      const scale = dragX.interpolate({
        inputRange: [-80, 0],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      });

      return (
        <View style={styles.leftAction}>
          <Animated.View style={[styles.actionButton, styles.deleteButton, { transform: [{ scale }] }]}>
            <MaterialCommunityIcons
              name="delete"
              size={iconSize.md}
              color="#fff"
            />
            <Text style={styles.actionText}>{t('common:actions.delete')}</Text>
          </Animated.View>
        </View>
      );
    },
    []
  );

  const handleDelete = useCallback(() => {
    if (!onDelete) return;

    Alert.alert(
      t('tasks:actions.deleteTitle'),
      t('tasks:actions.deleteConfirm', { title: task.title }),
      [
        {
          text: t('common:actions.cancel'),
          style: 'cancel',
          onPress: () => {
            // Close swipeable
            swipeableRef.current?.close();
          },
        },
        {
          text: t('common:actions.delete'),
          style: 'destructive',
          onPress: () => {
            onDelete(task.id);
          },
        },
      ]
    );
  }, [task.id, task.title, onDelete, t]);

  const swipeableProps = {
    ref: swipeableRef,
    renderRightActions,
    onSwipeableRightOpen: handleToggle,
    overshootRight: false,
    overshootLeft: false,
    ...(onDelete && {
      renderLeftActions,
      onSwipeableLeftOpen: handleDelete,
    }),
  };

  return (
    <FadeInScale delay={0} initialScale={0.95}>
      <Swipeable {...swipeableProps}>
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
                    name="calendar-outline"
                    size={iconSize.xs}
                    color={theme.colors.onSurfaceVariant}
                  />
                  <Text
                    variant="labelSmall"
                    style={{ color: theme.colors.onSurfaceVariant }}>
                    {startDateText}
                  </Text>
                </View>

                {timeText && (
                  <View style={styles.dueDateContainer}>
                    <MaterialCommunityIcons
                      name="clock-outline"
                      size={iconSize.xs}
                      color={theme.colors.onSurfaceVariant}
                    />
                    <Text
                      variant="labelSmall"
                      style={{ color: theme.colors.onSurfaceVariant }}>
                      {timeText}
                    </Text>
                  </View>
                )}

                {isOverdue && (
                  <MaterialCommunityIcons
                    name="alert-circle"
                    size={iconSize.sm}
                    color={theme.colors.error}
                  />
                )}

                <PriorityBadge priority={task.priority} size="small" />
              </View>
            </View>
          </View>
        </Card>
      </Swipeable>
    </FadeInScale>
  );
});

TaskItem.displayName = 'TaskItem';

const styles = StyleSheet.create({
  container: {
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
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  dueDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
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
  // Swipe Actions
  rightAction: {
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: spacing.md,
  },
  leftAction: {
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: spacing.md,
  },
  actionButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '100%',
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
  },
  completeButton: {
    backgroundColor: '#4CAF50',
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
});

export default TaskItem;
