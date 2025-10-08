/**
 * TaskListSkeleton Component
 * Loading placeholder for TaskList
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { TaskItemSkeleton } from './TaskItemSkeleton';

export interface TaskListSkeletonProps {
  count?: number;
}

export const TaskListSkeleton: React.FC<TaskListSkeletonProps> = ({ count = 5 }) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <TaskItemSkeleton key={`skeleton-${index}`} />
      ))}
    </View>
  );
};

TaskListSkeleton.displayName = 'TaskListSkeleton';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default TaskListSkeleton;
