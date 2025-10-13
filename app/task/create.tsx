/**
 * Create Task Screen
 * Form to create a new task with full options
 */

import { Button, Input, TimePicker } from '@/components/ui';
import { iconSize } from '@/constants/dimensions';
import { spacing } from '@/constants/spacing';
import { RecurrenceService } from '@/services/recurrence';
import { useCategoryStore } from '@/store/categoryStore';
import { useTaskStore } from '@/store/taskStore';
import type { CreateTaskInput, TaskPriority } from '@/types';
import { DEFAULT_TASK_PRIORITY, DEFAULT_TASK_STATUS } from '@/types';
import { formatDateToString, parseDateString, toUTC } from '@/utils/dateUtils';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CreateTaskScreen() {
  const { t, i18n } = useTranslation(['tasks', 'common', 'errors']);
  const theme = useTheme();
  const router = useRouter();
  const { categoryId, selectedDate } = useLocalSearchParams<{ categoryId?: string; selectedDate?: string }>();
  
  const createTask = useTaskStore((state) => state.createTask);
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);

  // Get date-fns locale based on current language
  const dateLocale = useMemo(() => i18n.language === 'es' ? es : enUS, [i18n.language]);

  // Initialize due date from params or today (using local timezone)
  const initialDate = selectedDate ? parseDateString(selectedDate) : new Date();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(categoryId || null);
  const [priority, setPriority] = useState<TaskPriority>(DEFAULT_TASK_PRIORITY);
  const [dueDate, setDueDate] = useState(initialDate);
  const [startTime, setStartTime] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceFrequency, setRecurrenceFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleCreate = async () => {
    if (!title.trim()) {
      setError(t('errors:tasks.titleRequired'));
      return;
    }

    setLoading(true);
    setError('');

    try {
      const input: CreateTaskInput = {
        title: title.trim(),
        description: description.trim() || null,
        startDate: toUTC(formatDateToString(dueDate)), // Convert to UTC before saving
        startTime: startTime, // HH:MM format
        priority: priority,
        status: DEFAULT_TASK_STATUS,
        categoryId: selectedCategoryId,
        parentTaskId: null,
        isRecurring: isRecurring,
        recurrencePattern: isRecurring ? {
          frequency: recurrenceFrequency,
          interval: 1,
        } : null,
        notificationId: null, // Deprecated field
        notificationIds: [], // Will be populated when notifications are scheduled
      };

      const newTask = await createTask(input);
      
      // If recurring, generate future instances
      if (isRecurring && newTask.recurrencePattern) {
        try {
          await RecurrenceService.generateInstances(newTask);
        } catch (error) {
          console.error('Failed to generate recurring instances:', error);
          // Don't fail the whole operation if instance generation fails
        }
      }
      
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors:tasks.createFailed'));
    } finally {
      setLoading(false);
    }
  };

  const onDateChange = (_event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDueDate(selectedDate);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={100}>
        <ScrollView 
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">

        <Input
          label={t('tasks:create.titleLabel')}
          value={title}
          onChangeText={setTitle}
          placeholder={t('tasks:create.titlePlaceholder')}
          required
          error={error}
          maxLength={255}
        />

        <Input
          label={t('tasks:create.descriptionLabel')}
          value={description}
          onChangeText={setDescription}
          placeholder={t('tasks:create.descriptionPlaceholder')}
          multiline
          numberOfLines={4}
        />

        {/* Priority Selector */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('tasks:priority.label')}
          </Text>
          <SegmentedButtons
            value={priority.toString()}
            onValueChange={(value) => setPriority(parseInt(value) as TaskPriority)}
            buttons={[
              { value: '1', label: t('tasks:priority.low') },
              { value: '2', label: t('tasks:priority.medium') },
              { value: '3', label: t('tasks:priority.high') },
              { value: '4', label: t('tasks:priority.critical') },
            ]}
          />
        </View>

        {/* Category Selector */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('tasks:form.category')}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            <Pressable
              style={[
                styles.categoryChip,
                !selectedCategoryId && { backgroundColor: theme.colors.primaryContainer },
              ]}
              onPress={() => setSelectedCategoryId(null)}>
              <Text
                variant="labelLarge"
                style={{ color: !selectedCategoryId ? theme.colors.onPrimaryContainer : theme.colors.onSurfaceVariant }}>
                {t('tasks:form.categoryNone')}
              </Text>
            </Pressable>
            {categories.map((category) => (
              <Pressable
                key={category.id}
                style={[
                  styles.categoryChip,
                  selectedCategoryId === category.id && { backgroundColor: `${category.color}20` },
                ]}
                onPress={() => setSelectedCategoryId(category.id)}>
                <MaterialCommunityIcons
                  name={category.icon as any}
                  size={iconSize.sm}
                  color={category.color}
                />
                <Text
                  variant="labelLarge"
                  style={{ color: selectedCategoryId === category.id ? category.color : theme.colors.onSurfaceVariant }}>
                  {category.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

          {/* Start Date & Time */}
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('tasks:form.date')}
            </Text>
            <Pressable
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}>
              <MaterialCommunityIcons
                name="calendar-start"
                size={iconSize.md}
                color={theme.colors.primary}
              />
              <Text variant="bodyLarge">
                {format(dueDate, 'EEEE, MMMM d, yyyy', { locale: dateLocale })}
              </Text>
            </Pressable>
            {showDatePicker && (
              <DateTimePicker
                value={dueDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
              />
            )}
            
            <View style={{ marginTop: spacing.md }}>
              <TimePicker
                value={startTime}
                onChange={setStartTime}
                label={t('tasks:form.time')}
              />
            </View>
          </View>

          {/* Recurring Task */}
          <View style={styles.section}>
            <Pressable
              style={styles.recurringToggle}
              onPress={() => setIsRecurring(!isRecurring)}>
              <MaterialCommunityIcons
                name={isRecurring ? "checkbox-marked" : "checkbox-blank-outline"}
                size={iconSize.md}
                color={theme.colors.primary}
              />
              <Text variant="titleMedium">
                {t('tasks:recurrence.repeat')}
              </Text>
            </Pressable>

            {isRecurring && (
              <View style={styles.recurringOptions}>
                <SegmentedButtons
                  value={recurrenceFrequency}
                  onValueChange={(value) => setRecurrenceFrequency(value as any)}
                  buttons={[
                    { value: 'daily', label: t('tasks:recurrence.daily') },
                    { value: 'weekly', label: t('tasks:recurrence.weekly') },
                    { value: 'monthly', label: t('tasks:recurrence.monthly') },
                  ]}
                />
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: spacing.sm }}>
                  {t('tasks:recurrence.repeat')} {recurrenceFrequency}
                </Text>
              </View>
            )}
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <Button
              onPress={() => router.back()}
              variant="outlined"
              style={styles.button}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              onPress={handleCreate}
              variant="filled"
              loading={loading}
              disabled={loading}
              style={styles.button}>
              {t('tasks:create.button')}
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: spacing.md,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  title: {
    marginBottom: spacing.lg,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  categoryScroll: {
    flexDirection: 'row',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    marginRight: spacing.sm,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: 'transparent',
  },
  recurringToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
  },
  recurringOptions: {
    marginTop: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  button: {
    flex: 1,
  },
});
