import { SearchModal } from '@/components/search';
import { TaskList } from '@/components/tasks/TaskList';
import { spacing } from '@/constants/spacing';
import { useTaskStore } from '@/store/taskStore';
import { format } from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { FAB, IconButton, ProgressBar, Snackbar, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TodayScreen() {
  const { t, i18n } = useTranslation(['tasks', 'common']);
  const theme = useTheme();
  const router = useRouter();
  
  const tasks = useTaskStore((state) => state.todayTasks);
  const loading = useTaskStore((state) => state.loading);
  const error = useTaskStore((state) => state.error);
  const fetchTasksDueToday = useTaskStore((state) => state.fetchTasksDueToday);
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);
  const clearError = useTaskStore((state) => state.clearError);

  const [refreshing, setRefreshing] = React.useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  
  // Get date-fns locale based on current language
  const dateLocale = useMemo(() => i18n.language === 'es' ? es : enUS, [i18n.language]);

  // Calculate progress
  const progress = useMemo(() => {
    const total = tasks.length;
    const completedCount = tasks.filter(t => t.status === 'completed').length;
    const progressValue = total > 0 ? completedCount / total : 0;

    return {
      value: progressValue,
      completed: completedCount,
      total: total,
      percentage: Math.round(progressValue * 100),
    };
  }, [tasks]);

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
  const todayFormatted = format(new Date(), 'EEEE, MMMM d', { locale: dateLocale });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text variant="headlineMedium" style={styles.title}>
              {t('tasks:today')}
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {todayFormatted}
            </Text>
          </View>
          <IconButton
            icon="magnify"
            size={24}
            onPress={() => setSearchVisible(true)}
            iconColor={theme.colors.onSurface}
          />
        </View>

        {/* Progress Bar */}
        {progress.total > 0 && (
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {t('tasks:progress.completed', { completed: progress.completed, total: progress.total })}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.primary, fontWeight: '600' }}>
                {progress.percentage}%
              </Text>
            </View>
            <ProgressBar
              progress={progress.value}
              color={theme.colors.primary}
              style={styles.progressBar}
            />
          </View>
        )}
      </View>

      {/* Task List */}
      <TaskList
        tasks={tasks}
        onToggle={handleToggle}
        onPress={handleTaskPress}
        loading={loading}
        emptyTitle={t('tasks:list.empty')}
        emptyDescription={t('tasks:list.emptyDescription')}
        emptyActionLabel={t('tasks:actions.newTask')}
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
        label={t('tasks:actions.newTask')}
        accessibilityLabel={t('tasks:actions.newTask')}
        accessibilityHint={t('tasks:create.titlePlaceholder')}
      />

      {/* Error Snackbar */}
      <Snackbar
        visible={!!error}
        onDismiss={clearError}
        duration={3000}
        action={{
          label: t('common:actions.dismiss'),
          onPress: clearError,
        }}>
        {error}
      </Snackbar>

      {/* Search Modal */}
      <SearchModal
        visible={searchVisible}
        onDismiss={() => setSearchVisible(false)}
        tasks={tasks}
        onTaskPress={(id) => {
          setSearchVisible(false);
          handleTaskPress(id);
        }}
        onToggle={handleToggle}
        showCategory={true}
      />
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
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    marginBottom: spacing.xs,
  },
  progressContainer: {
    marginTop: spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },

  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
  },
});
