/**
 * Edit Task Screen
 * Form to edit an existing task
 */

import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, useTheme, SegmentedButtons } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { format, parseISO } from 'date-fns';
import { getTaskById } from '@/services/database/taskService';
import { useTaskStore } from '@/store/taskStore';
import { useCategoryStore } from '@/store/categoryStore';
import { Button, Input, LoadingSpinner, ErrorMessage } from '@/components/ui';
import { spacing } from '@/constants/spacing';
import { iconSize } from '@/constants/dimensions';
import type { UpdateTaskInput, TaskPriority } from '@/types';

export default function EditTaskScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const updateTask = useTaskStore((state) => state.updateTask);
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [priority, setPriority] = useState<TaskPriority>(2);
  const [dueDate, setDueDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories();
    loadTask();
  }, [id]);

  const loadTask = async () => {
    if (!id) return;
    
    setLoading(true);
    try {
      const task = await getTaskById(id);
      if (task) {
        setTitle(task.title);
        setDescription(task.description || '');
        setSelectedCategoryId(task.categoryId);
        setPriority(task.priority);
        setDueDate(task.dueDate ? parseISO(task.dueDate) : new Date());
      } else {
        setError('Task not found');
      }
    } catch (err) {
      setError('Failed to load task');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    if (!id) return;

    setSaving(true);
    setError('');

    try {
      const updates: UpdateTaskInput = {
        title: title.trim(),
        description: description.trim() || null,
        dueDate: format(dueDate, 'yyyy-MM-dd'),
        priority: priority,
        categoryId: selectedCategoryId,
      };

      await updateTask(id, updates);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  const onDateChange = (_event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDueDate(selectedDate);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading task..." />;
  }

  if (error && !title) {
    return <ErrorMessage message={error} onRetry={loadTask} />;
  }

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
          <Text variant="headlineMedium" style={styles.title}>
            Edit Task
          </Text>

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

          {/* Due Date */}
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Due Date
            </Text>
            <Pressable
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}>
              <MaterialCommunityIcons
                name="calendar"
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
              onPress={handleSave}
              variant="filled"
              loading={saving}
              disabled={saving}
              style={styles.button}>
              Save Changes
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
