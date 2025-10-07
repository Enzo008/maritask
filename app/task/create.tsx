/**
 * Create Task Screen
 * Form to create a new task
 */

import React, { useState } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTaskStore } from '@/store/taskStore';
import { Button, Input } from '@/components/ui';
import { spacing } from '@/constants/spacing';
import type { CreateTaskInput } from '@/types';
import { DEFAULT_TASK_PRIORITY, DEFAULT_TASK_STATUS } from '@/types';

export default function CreateTaskScreen() {
  const theme = useTheme();
  const router = useRouter();
  const createTask = useTaskStore((state) => state.createTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
        dueDate: new Date().toISOString().split('T')[0], // Today
        dueTime: null,
        priority: DEFAULT_TASK_PRIORITY,
        status: DEFAULT_TASK_STATUS,
        categoryId: null,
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
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  button: {
    flex: 1,
  },
});
