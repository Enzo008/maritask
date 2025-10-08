/**
 * TaskList Component
 * Optimized list of tasks with FlatList
 */

import React, { useCallback } from 'react';
import { StyleSheet, FlatList, ListRenderItem } from 'react-native';
import { spacing } from '@/constants/spacing';
import type { Task, TaskWithCategory } from '@/types';
import { TaskItem } from './TaskItem';
import { TaskListSkeleton } from './TaskListSkeleton';
import { EmptyState } from '../ui/EmptyState';

export interface TaskListProps {
  tasks: Task[] | TaskWithCategory[];
  onToggle: (id: string) => void;
  onPress?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  showCategory?: boolean;
  testID?: string;
  ListHeaderComponent?: React.ReactElement | null;
  contentContainerStyle?: any;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onToggle,
  onPress,
  onEdit,
  onDelete,
  loading = false,
  emptyTitle = 'No tasks yet',
  emptyDescription = 'Create your first task to get started',
  emptyActionLabel,
  onEmptyAction,
  showCategory = false,
  testID,
  ListHeaderComponent,
  contentContainerStyle,
  onRefresh,
  refreshing = false,
}) => {
  const isTaskWithCategory = (task: Task | TaskWithCategory): task is TaskWithCategory => {
    return 'categoryName' in task;
  };

  const renderItem: ListRenderItem<Task | TaskWithCategory> = useCallback(
    ({ item }) => (
      <TaskItem
        task={item}
        onToggle={onToggle}
        {...(onPress && { onPress })}
        {...(onEdit && { onEdit })}
        {...(onDelete && { onDelete })}
        showCategory={showCategory}
        categoryName={isTaskWithCategory(item) ? item.categoryName : null}
        categoryColor={isTaskWithCategory(item) ? item.categoryColor : null}
        testID={`task-item-${item.id}`}
      />
    ),
    [onToggle, onPress, onEdit, onDelete, showCategory]
  );

  const keyExtractor = useCallback((item: Task | TaskWithCategory) => item.id, []);

  const renderEmpty = useCallback(() => {
    if (loading) {
      return null; // Skeleton will be shown instead
    }

    return (
      <EmptyState
        icon="checkbox-marked-outline"
        title={emptyTitle}
        description={emptyDescription}
        {...(emptyActionLabel && { actionLabel: emptyActionLabel })}
        {...(onEmptyAction && { onAction: onEmptyAction })}
      />
    );
  }, [loading, emptyTitle, emptyDescription, emptyActionLabel, onEmptyAction]);

  // Show skeleton on initial load
  if (loading && tasks.length === 0) {
    return <TaskListSkeleton count={5} />;
  }

  return (
    <FlatList
      data={tasks}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      ListEmptyComponent={renderEmpty}
      ListHeaderComponent={ListHeaderComponent}
      contentContainerStyle={[
        styles.contentContainer,
        tasks.length === 0 && styles.emptyContainer,
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      windowSize={10}
      testID={testID}
      // Pull to Refresh
      onRefresh={onRefresh}
      refreshing={refreshing}
    />
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    padding: spacing.md,
  },
  emptyContainer: {
    flex: 1,
  },
});

export default TaskList;
