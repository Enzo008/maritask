/**
 * Category Detail Screen
 * View all tasks in a category and manage the category
 */

import { TaskList } from '@/components/tasks/TaskList';
import { ErrorMessage, LoadingSpinner } from '@/components/ui';
import { iconSize } from '@/constants/dimensions';
import { spacing } from '@/constants/spacing';
import { getCategoryById } from '@/services/database/categoryService';
import { getTasksWithCategory } from '@/services/database/taskService';
import { useTaskStore } from '@/store/taskStore';
import type { Category, TaskWithCategory } from '@/types';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { FAB, Snackbar, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CategoryDetailScreen() {
  const { t } = useTranslation(['tasks', 'common', 'errors']);
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [category, setCategory] = useState<Category | null>(null);
  const [tasks, setTasks] = useState<TaskWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);

  // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadCategoryData();
    }, [id])
  );

  const loadCategoryData = async () => {
    if (!id) return;

    setLoading(true);
    setError('');

    try {
      const [categoryData, tasksData] = await Promise.all([
        getCategoryById(id),
        getTasksWithCategory({ categoryId: id }),
      ]);

      if (categoryData) {
        setCategory(categoryData);
        setTasks(tasksData);
      } else {
        setError(t('errors:categories.notFound'));
      }
    } catch (err) {
      setError(t('errors:categories.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = useCallback(async (taskId: string) => {
    try {
      await toggleTaskCompletion(taskId);
      await loadCategoryData(); // Reload to update counts
    } catch (err) {
      setError(t('errors:tasks.updateFailed'));
    }
  }, [toggleTaskCompletion, t]);

  const handleTaskPress = useCallback((taskId: string) => {
    router.push(`/task/${taskId}` as any);
  }, [router]);

  const handleCreateTask = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    router.push(`/task/create?categoryId=${id}&selectedDate=${today}` as any);
  }, [router, id]);


  if (loading) {
    return <LoadingSpinner fullScreen message={t('common:categories.loading')} />;
  }

  if (error && !category) {
    return (
      <ErrorMessage
        message={error}
        onRetry={loadCategoryData}
      />
    );
  }

  if (!category) {
    return null;
  }

  const activeTasks = tasks.filter(t => t.status !== 'completed' && t.status !== 'archived');

  return (
    <>
      <Stack.Screen 
        options={{
          title: category?.name || t('tasks:categories'),
          headerShown: true,
        }}
      />
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Header */}
        <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={[styles.iconContainer, { backgroundColor: `${category.color}20` }]}>
            <MaterialCommunityIcons
              name={category.icon as any}
              size={iconSize.xl}
              color={category.color}
            />
          </View>
          <View style={styles.headerInfo}>
            <Text variant="headlineMedium" style={styles.title}>
              {category.name}
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {tasks.length} {tasks.length === 1 ? t('tasks:title').toLowerCase().slice(0, -1) : t('tasks:title').toLowerCase()}
              {activeTasks.length > 0 && ` • ${activeTasks.length} ${t('tasks:list.pending').toLowerCase()}`}
            </Text>
          </View>
        </View>
      </View>

      {/* Task List */}
      <TaskList
        tasks={tasks}
        onToggle={handleToggle}
        onPress={handleTaskPress}
        loading={loading}
        emptyTitle={t('tasks:list.empty')}
        emptyDescription={t('tasks:list.emptyDescription')}
        emptyActionLabel={t('common:actions.create')}
        onEmptyAction={handleCreateTask}
        showCategory={false}
        testID="category-task-list"
      />

      {/* Edit Category Button */}
      <FAB
        icon="pencil"
        style={[styles.editFab, { backgroundColor: theme.colors.surfaceVariant }]}
        onPress={() => router.push(`/category/edit/${category.id}` as any)}
        small
      />

      {/* FAB for creating tasks */}
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: category.color }]}
        onPress={handleCreateTask}
        label={t('tasks:actions.newTask')}
      />

        {/* Error Snackbar */}
        <Snackbar
          visible={!!error}
          onDismiss={() => setError('')}
          duration={3000}
          action={{
            label: t('common:actions.dismiss'),
            onPress: () => setError(''),
          }}>
          {error}
        </Snackbar>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
  },
  title: {
    marginBottom: spacing.xs,
  },
  editFab: {
    position: 'absolute',
    right: spacing.md,
    bottom: 88, // Above the main FAB
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
  },
});
