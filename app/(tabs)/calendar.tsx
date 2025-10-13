/**
 * Calendar Screen
 * View tasks by day, week, or month
 */

import { TaskList } from '@/components/tasks/TaskList';
import { iconSize } from '@/constants/dimensions';
import { spacing } from '@/constants/spacing';
import { useTaskStore } from '@/store/taskStore';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { addWeeks, eachDayOfInterval, endOfWeek, format, isSameDay, parseISO, startOfWeek, subWeeks } from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { FAB, SegmentedButtons, Snackbar, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

// Configure calendar locales
LocaleConfig.locales['es'] = {
  monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  monthNamesShort: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  dayNamesShort: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
  today: 'Hoy'
};

LocaleConfig.locales['en'] = {
  monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  today: 'Today'
};

type CalendarView = 'day' | 'week' | 'month';

export default function CalendarScreen() {
  const { t, i18n } = useTranslation(['tasks', 'common']);
  const theme = useTheme();
  const router = useRouter();

  const [view, setView] = useState<CalendarView>('month');
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // Get date-fns locale based on current language
  const dateLocale = useMemo(() => i18n.language === 'es' ? es : enUS, [i18n.language]);
  
  // Set calendar locale when language changes
  useEffect(() => {
    LocaleConfig.defaultLocale = i18n.language === 'es' ? 'es' : 'en';
  }, [i18n.language]);
  
  const tasks = useTaskStore((state) => state.allTasks);
  const loading = useTaskStore((state) => state.loading);
  const error = useTaskStore((state) => state.error);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);
  const clearError = useTaskStore((state) => state.clearError);

  const [refreshing, setRefreshing] = React.useState(false);

  // Fetch all tasks when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchTasks();
    }, [fetchTasks])
  );

  // Handle pull to refresh
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchTasks();
    } finally {
      setRefreshing(false);
    }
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
          {t('tasks:calendar')}
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {format(selectedDate, 'MMMM d, yyyy', { locale: dateLocale })}
        </Text>
      </View>

      {/* View Selector */}
      <View style={styles.viewSelector}>
        <SegmentedButtons
          value={view}
          onValueChange={(value) => setView(value as CalendarView)}
          buttons={[
            { value: 'day', label: t('common:calendar.day') },
            { value: 'week', label: t('common:calendar.week') },
            { value: 'month', label: t('common:calendar.month') },
          ]}
        />
      </View>

      <TaskList
        tasks={view === 'week' ? tasksForWeek : tasksForSelectedDate}
        onToggle={handleToggle}
        onPress={handleTaskPress}
        loading={loading}
        emptyTitle={t('tasks:list.empty')}
        emptyDescription={t('tasks:list.emptyDescription')}
        emptyActionLabel={t('tasks:actions.newTask')}
        onEmptyAction={handleCreateTask}
        showCategory={true}
        testID="calendar-task-list"
        onRefresh={handleRefresh}
        refreshing={refreshing}
        ListHeaderComponent={
          <>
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
                    {format(weekStart, 'MMM d', { locale: dateLocale })} - {format(weekEnd, 'MMM d, yyyy', { locale: dateLocale })}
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
                          {format(day, 'EEE', { locale: dateLocale })}
                        </Text>
                        <Text variant="titleMedium" style={{ color: isSelected ? theme.colors.primary : theme.colors.onSurface }}>
                          {format(day, 'd', { locale: dateLocale })}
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
              {view === 'day' && t('common:time.tasksFor', { date: format(selectedDate, 'MMMM d', { locale: dateLocale }) })}
              {view === 'week' && t('common:time.tasksThisWeek', { 
                start: format(weekStart, 'MMM d', { locale: dateLocale }), 
                end: format(weekEnd, 'MMM d', { locale: dateLocale }) 
              })}
              {view === 'month' && t('common:time.tasksFor', { date: format(selectedDate, 'MMMM d', { locale: dateLocale }) })}
            </Text>
          </>
        }
      />

      {/* FAB */}
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={handleCreateTask}
        label={t('tasks:actions.newTask')}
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
