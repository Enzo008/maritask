/**
 * Task Detail Screen
 * View and manage a single task
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Text, useTheme, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getTaskById } from '@/services/database/taskService';
import { useTaskStore } from '@/store/taskStore';
import { Button, LoadingSpinner, ErrorMessage } from '@/components/ui';
import { PriorityBadge, StatusBadge } from '@/components/tasks';
import { spacing } from '@/constants/spacing';
import { formatFromUTC } from '@/utils/dateUtils';
import type { Task } from '@/types';

export default function TaskDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);

  useEffect(() => {
    loadTask();
  }, [id]);

  const loadTask = async () => {
    if (!id) return;
    
    setLoading(true);
    setError('');
    
    try {
      const taskData = await getTaskById(id);
      if (taskData) {
        setTask(taskData);
      } else {
        setError('Task not found');
      }
    } catch (err) {
      setError('Failed to load task');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async () => {
    if (!task) return;
    
    try {
      await toggleTaskCompletion(task.id);
      await loadTask(); // Reload to get updated status
    } catch (err) {
      setError('Failed to update task');
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    
    try {
      await deleteTask(task.id);
      router.back();
    } catch (err) {
      setError('Failed to delete task');
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading task..." />;
  }

  if (error || !task) {
    return (
      <ErrorMessage
        message={error || 'Task not found'}
        onRetry={loadTask}
      />
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView style={styles.content}>
        {/* Title */}
        <Text variant="headlineMedium" style={styles.title}>
          {task.title}
        </Text>

        {/* Badges */}
        <View style={styles.badges}>
          <PriorityBadge priority={task.priority} />
          <StatusBadge status={task.status} />
        </View>

        <Divider style={styles.divider} />

        {/* Description */}
        {task.description && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Description
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {task.description}
            </Text>
          </View>
        )}

        {/* Dates */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Dates
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Start: {formatFromUTC(task.startDate, 'MMMM d, yyyy')}
          </Text>
          {task.dueDate && (
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              Due: {formatFromUTC(task.dueDate, 'MMMM d, yyyy')}
              {task.dueTime && ` at ${task.dueTime}`}
            </Text>
          )}
        </View>

        {/* Metadata */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Details
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Created: {formatFromUTC(task.createdAt)}
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Updated: {formatFromUTC(task.updatedAt)}
          </Text>
          {task.completedAt && (
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              Completed: {formatFromUTC(task.completedAt)}
            </Text>
          )}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            onPress={() => router.push(`/task/edit/${task.id}` as any)}
            variant="filled"
            style={styles.actionButton}>
            Edit Task
          </Button>
          
          <Button
            onPress={handleToggle}
            variant="outlined"
            style={styles.actionButton}>
            {task.status === 'completed' ? 'Mark Incomplete' : 'Mark Complete'}
          </Button>
          
          <Button
            onPress={handleDelete}
            variant="outlined"
            style={styles.actionButton}>
            Delete Task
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
    marginBottom: spacing.md,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  divider: {
    marginVertical: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    marginBottom: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  actionButton: {
    width: '100%',
  },
});
