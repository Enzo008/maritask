/**
 * Calendar Screen
 * View tasks by day, week, or month
 */

import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Text, useTheme, SegmentedButtons, FAB, Snackbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Calendar } from 'react-native-calendars';
import { format, isSameDay } from 'date-fns';
import { useTaskStore } from '@/store/taskStore';
import { TaskList } from '@/components/tasks/TaskList';
import { spacing } from '@/constants/spacing';

type CalendarView = 'day' | 'week' | 'month';

export default function CalendarScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [view, setView] = useState<CalendarView>('month');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  const tasks = useTaskStore((state) => state.tasks);
  const loading = useTaskStore((state) => state.loading);
  const error = useTaskStore((state) => state.error);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);
  const clearError = useTaskStore((state) => state.clearError);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleToggle = useCallback(async (id: string) => {
    try {
      await toggleTaskCompletion(id);
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  }, [toggleTaskCompletion]);

  const handleTaskPress = useCallback((id: string) => {
    router.push(`/task/${id}` as any);
  }, [router]);

  const handleCreateTask = useCallback(() => {
    router.push('/task/create' as any);
  }, [router]);

  // Get tasks for selected date
  const tasksForSelectedDate = tasks.filter(task => 
    task.dueDate && isSameDay(new Date(task.dueDate), new Date(selectedDate))
  );

  // Create marked dates for calendar
  const markedDates = tasks.reduce((acc, task) => {
    if (task.dueDate) {
      const dateKey = task.dueDate;
      if (!acc[dateKey]) {
        acc[dateKey] = { marked: true, dotColor: theme.colors.primary };
      }
    }
    return acc;
  }, {} as any);

  // Add selected date
  markedDates[selectedDate] = {
    ...markedDates[selectedDate],
    selected: true,
    selectedColor: theme.colors.primary,
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          Calendar
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {format(new Date(selectedDate), 'MMMM d, yyyy')}
        </Text>
      </View>

      {/* View Selector */}
      <View style={styles.viewSelector}>
        <SegmentedButtons
          value={view}
          onValueChange={(value) => setView(value as CalendarView)}
          buttons={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
        />
      </View>

      <ScrollView style={styles.content}>
        {/* Calendar View */}
        {view === 'month' && (
          <Calendar
            current={selectedDate}
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={markedDates}
            theme={{
              backgroundColor: theme.colors.background,
              calendarBackground: theme.colors.surface,
              textSectionTitleColor: theme.colors.onSurfaceVariant,
              selectedDayBackgroundColor: theme.colors.primary,
              selectedDayTextColor: theme.colors.onPrimary,
              todayTextColor: theme.colors.primary,
              dayTextColor: theme.colors.onSurface,
              textDisabledColor: theme.colors.onSurfaceDisabled,
              dotColor: theme.colors.primary,
              selectedDotColor: theme.colors.onPrimary,
              arrowColor: theme.colors.primary,
              monthTextColor: theme.colors.onSurface,
            }}
          />
        )}

        {/* Tasks for Selected Date */}
        <View style={styles.tasksSection}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Tasks for {format(new Date(selectedDate), 'MMMM d')}
          </Text>
          <TaskList
            tasks={tasksForSelectedDate}
            onToggle={handleToggle}
            onPress={handleTaskPress}
            loading={loading}
            emptyTitle="No tasks for this date"
            emptyDescription="Create a task for this day"
            emptyActionLabel="Create Task"
            onEmptyAction={handleCreateTask}
            showCategory={true}
            testID="calendar-task-list"
          />
        </View>
      </ScrollView>

      {/* FAB */}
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
  viewSelector: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  content: {
    flex: 1,
  },
  tasksSection: {
    padding: spacing.md,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
  },
});
