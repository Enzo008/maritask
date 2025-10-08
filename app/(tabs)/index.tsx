import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, FAB, useTheme, Snackbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { format } from 'date-fns';
import { useTaskStore } from '@/store/taskStore';
import { TaskList } from '@/components/tasks/TaskList';
import { spacing } from '@/constants/spacing';

export default function TodayScreen() {
  const theme = useTheme();
  const router = useRouter();
  
  const tasks = useTaskStore((state) => state.todayTasks);
  const loading = useTaskStore((state) => state.loading);
  const error = useTaskStore((state) => state.error);
  const fetchTasksDueToday = useTaskStore((state) => state.fetchTasksDueToday);
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);
  const clearError = useTaskStore((state) => state.clearError);

  const [refreshing, setRefreshing] = React.useState(false);

  // Fetch tasks when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchTasksDueToday();
    }, [fetchTasksDueToday])
  );

  // Handle pull to refresh
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchTasksDueToday();
    } finally {
      setRefreshing(false);
    }
  }, [fetchTasksDueToday]);

  // Handle task toggle
  const handleToggle = useCallback(async (id: string) => {
    try {
      await toggleTaskCompletion(id);
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  }, [toggleTaskCompletion]);

  // Handle task press (navigate to detail)
  const handleTaskPress = useCallback((id: string) => {
    router.push(`/task/${id}` as any);
  }, [router]);

  // Handle create task
  const handleCreateTask = useCallback(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    router.push(`/task/create?selectedDate=${today}` as any);
  }, [router]);

  // Get today's date formatted
  const todayFormatted = format(new Date(), 'EEEE, MMMM d');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          Today
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {todayFormatted}
        </Text>
      </View>

      {/* Task List */}
      <TaskList
        tasks={tasks}
        onToggle={handleToggle}
        onPress={handleTaskPress}
        loading={loading}
        emptyTitle="No tasks for today"
        emptyDescription="Create a task to get started"
        emptyActionLabel="Create Task"
        onEmptyAction={handleCreateTask}
        showCategory={true}
        testID="today-task-list"
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={handleCreateTask}
        label="New Task"
      />

      {/* Error Snackbar */}
      <Snackbar
        visible={!!error}
        onDismiss={clearError}
        duration={3000}
        action={{
          label: 'Dismiss',
          onPress: clearError,
        }}>
        {error}
      </Snackbar>
    </SafeAreaView>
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
  title: {
    marginBottom: spacing.xs,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
  },
});
