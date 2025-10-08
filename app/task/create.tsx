/**
 * Create Task Screen
 * Form to create a new task with full options
 */

import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, useTheme, SegmentedButtons } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { format } from 'date-fns';
import { useTaskStore } from '@/store/taskStore';
import { useCategoryStore } from '@/store/categoryStore';
import { Button, Input, TimePicker } from '@/components/ui';
import { spacing } from '@/constants/spacing';
import { iconSize } from '@/constants/dimensions';
import { parseDateString, formatDateToString, toUTC } from '@/utils/dateUtils';
import { RecurrenceService } from '@/services/recurrence';
import type { CreateTaskInput, TaskPriority } from '@/types';
import { DEFAULT_TASK_PRIORITY, DEFAULT_TASK_STATUS } from '@/types';

export default function CreateTaskScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { categoryId, selectedDate } = useLocalSearchParams<{ categoryId?: string; selectedDate?: string }>();
  
  const createTask = useTaskStore((state) => state.createTask);
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);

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
      setError('Title is required');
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
        notificationId: null, // Will be set when notification is scheduled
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
      setError(err instanceof Error ? err.message : 'Failed to create task');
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
          label="Title"
          value={title}
          onChangeText={setTitle}
          placeholder="Enter task title"
          required
          error={error}
          maxLength={255}
        />

        <Input
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Add details (optional)"
          multiline
          numberOfLines={4}
        />

        {/* Priority Selector */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Priority
          </Text>
          <SegmentedButtons
            value={priority.toString()}
            onValueChange={(value) => setPriority(parseInt(value) as TaskPriority)}
            buttons={[
              { value: '1', label: 'Low' },
              { value: '2', label: 'Medium' },
              { value: '3', label: 'High' },
              { value: '4', label: 'Critical' },
            ]}
          />
        </View>

        {/* Category Selector */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Category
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
                None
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
              Scheduled Date & Time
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
                {format(dueDate, 'EEEE, MMMM d, yyyy')}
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
                label="Time (optional)"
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
                Repeat this task
              </Text>
            </Pressable>

            {isRecurring && (
              <View style={styles.recurringOptions}>
                <SegmentedButtons
                  value={recurrenceFrequency}
                  onValueChange={(value) => setRecurrenceFrequency(value as any)}
                  buttons={[
                    { value: 'daily', label: 'Daily' },
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'monthly', label: 'Monthly' },
                  ]}
                />
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: spacing.sm }}>
                  This task will repeat {recurrenceFrequency}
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
              Cancel
            </Button>
            <Button
              onPress={handleCreate}
              variant="filled"
              loading={loading}
              disabled={loading}
              style={styles.button}>
              Create Task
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
