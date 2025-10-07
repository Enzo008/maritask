/**
 * Create Task Screen
 * Form to create a new task with full options
 */

import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Pressable } from 'react-native';
import { Text, useTheme, SegmentedButtons } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTaskStore } from '@/store/taskStore';
import { useCategoryStore } from '@/store/categoryStore';
import { Button, Input } from '@/components/ui';
import { spacing } from '@/constants/spacing';
import { iconSize } from '@/constants/dimensions';
import type { CreateTaskInput, TaskPriority } from '@/types';
import { DEFAULT_TASK_PRIORITY, DEFAULT_TASK_STATUS } from '@/types';

export default function CreateTaskScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { categoryId } = useLocalSearchParams<{ categoryId?: string }>();
  
  const createTask = useTaskStore((state) => state.createTask);
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(categoryId || null);
  const [priority, setPriority] = useState<TaskPriority>(DEFAULT_TASK_PRIORITY);
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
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
        dueDate: dueDate,
        dueTime: null,
        priority: priority,
        status: DEFAULT_TASK_STATUS,
        categoryId: selectedCategoryId,
        parentTaskId: null,
        isRecurring: false,
        recurrencePattern: null,
      };

      await createTask(input);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView style={styles.content}>
        <Text variant="headlineMedium" style={styles.title}>
          New Task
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
          <Input
            label="Date"
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD"
          />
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
