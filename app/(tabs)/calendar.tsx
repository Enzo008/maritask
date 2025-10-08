/**
 * Calendar Screen
 * View tasks by day, week, or month
 */

import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme, SegmentedButtons, FAB, Snackbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Calendar } from 'react-native-calendars';
import { format, isSameDay, startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks, parseISO } from 'date-fns';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTaskStore } from '@/store/taskStore';
import { TaskList } from '@/components/tasks/TaskList';
import { spacing } from '@/constants/spacing';
import { iconSize } from '@/constants/dimensions';

type CalendarView = 'day' | 'week' | 'month';

export default function CalendarScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [view, setView] = useState<CalendarView>('month');
  const [selectedDate, setSelectedDate] = useState(new Date());
  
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
    const dateString = format(selectedDate, 'yyyy-MM-dd');
    router.push(`/task/create?selectedDate=${dateString}` as any);
  }, [router, selectedDate]);

  // Navigation handlers
  const goToPreviousWeek = () => setSelectedDate(subWeeks(selectedDate, 1));
  const goToNextWeek = () => setSelectedDate(addWeeks(selectedDate, 1));

  // Get week range
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 }); // Monday
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  // Get tasks for selected date (Day view) - filter by startDate
  const tasksForSelectedDate = tasks.filter(task => 
    task.startDate && isSameDay(parseISO(task.startDate), selectedDate)
  );

  // Get tasks for week (Week view) - filter by startDate
  const tasksForWeek = tasks.filter(task => {
    if (!task.startDate) return false;
    const taskDate = parseISO(task.startDate);
    return taskDate >= weekStart && taskDate <= weekEnd;
  });

  // Create marked dates for calendar - use startDate
  const selectedDateString = format(selectedDate, 'yyyy-MM-dd');
  const markedDates = tasks.reduce((acc, task) => {
    if (task.startDate) {
      const dateKey = task.startDate;
      if (!acc[dateKey]) {
        acc[dateKey] = { marked: true, dotColor: theme.colors.primary };
      }
    }
    return acc;
  }, {} as any);

  // Add selected date
  markedDates[selectedDateString] = {
    ...markedDates[selectedDateString],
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
          {format(selectedDate, 'MMMM d, yyyy')}
        </Text>
      </View>

      {/* View Selector */}
      <View style={styles.viewSelector}>
        <SegmentedButtons
          value={view}
          onValueChange={(value) => setView(value as CalendarView)}
          buttons={[
            { value: 'day', label: 'Day' },
            { value: 'month', label: 'Month' },
          ]}
        />
      </View>

      {/* Task List with Calendar Header */}
      <TaskList
        tasks={view === 'week' ? tasksForWeek : tasksForSelectedDate}
        onToggle={handleToggle}
        onPress={handleTaskPress}
        loading={loading}
        emptyTitle={view === 'week' ? "No tasks this week" : "No tasks for this date"}
        emptyDescription="Create a task"
        emptyActionLabel="Create Task"
        onEmptyAction={handleCreateTask}
        showCategory={true}
        testID="calendar-task-list"
        ListHeaderComponent={
          <>
            {/* Month View */}
            {view === 'month' && (
              <Calendar
                current={selectedDateString}
                onDayPress={(day) => setSelectedDate(parseISO(day.dateString))}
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

            {/* Week View */}
            {view === 'week' && (
              <View style={styles.weekView}>
                <View style={styles.weekNavigation}>
                  <MaterialCommunityIcons
                    name="chevron-left"
                    size={iconSize.lg}
                    color={theme.colors.primary}
                    onPress={goToPreviousWeek}
                  />
                  <Text variant="titleMedium">
                    {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
                  </Text>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={iconSize.lg}
                    color={theme.colors.primary}
                    onPress={goToNextWeek}
                  />
                </View>
                <View style={styles.weekDays}>
                  {weekDays.map((day) => {
                    const dayTasks = tasks.filter(task => 
                      task.startDate && isSameDay(parseISO(task.startDate), day)
                    );
                    const isSelected = isSameDay(day, selectedDate);
                    return (
                      <View key={day.toISOString()} style={[styles.weekDay, isSelected && { backgroundColor: `${theme.colors.primary}20` }]}>
                        <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                          {format(day, 'EEE')}
                        </Text>
                        <Text variant="titleMedium" style={{ color: isSelected ? theme.colors.primary : theme.colors.onSurface }}>
                          {format(day, 'd')}
                        </Text>
                        {dayTasks.length > 0 && (
                          <View style={[styles.taskDot, { backgroundColor: theme.colors.primary }]} />
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Section Title */}
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {view === 'day' && `Tasks for ${format(selectedDate, 'MMMM d')}`}
              {view === 'week' && `Tasks this week (${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d')})`}
              {view === 'month' && `Tasks for ${format(selectedDate, 'MMMM d')}`}
            </Text>
          </>
        }
      />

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
  weekView: {
    padding: spacing.md,
  },
  weekNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  weekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: spacing.xs,
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: 8,
  },
  taskDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
  },
});
