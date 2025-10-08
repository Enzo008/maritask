/**
 * TaskItemSkeleton Component
 * Loading placeholder for TaskItem
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@/constants/spacing';
import { Skeleton } from '../ui/Skeleton';
import { Card } from '../ui/Card';

export const TaskItemSkeleton: React.FC = () => {
  return (
    <Card variant="elevated" style={styles.container}>
      <View style={styles.content}>
        {/* Priority Indicator */}
        <Skeleton width={4} height={60} borderRadius={2} />

        {/* Checkbox */}
        <Skeleton width={24} height={24} borderRadius={12} />

        {/* Task Info */}
        <View style={styles.taskInfo}>
          {/* Title */}
          <Skeleton width="80%" height={20} borderRadius={4} />

          {/* Description */}
          <Skeleton width="60%" height={16} borderRadius={4} style={styles.description} />

          {/* Meta Info */}
          <View style={styles.metaContainer}>
            <Skeleton width={80} height={16} borderRadius={4} />
            <Skeleton width={60} height={16} borderRadius={4} />
            <Skeleton width={50} height={20} borderRadius={10} />
          </View>
        </View>
      </View>
    </Card>
  );
};

TaskItemSkeleton.displayName = 'TaskItemSkeleton';

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  taskInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  description: {
    marginTop: spacing.xs,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});

export default TaskItemSkeleton;
