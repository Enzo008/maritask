/**
 * Task Detail Screen
 * View and manage a single task
 */

import { PriorityBadge, StatusBadge } from '@/components/tasks';
import { Button, ErrorMessage, LoadingSpinner } from '@/components/ui';
import { spacing } from '@/constants/spacing';
import { getTaskById } from '@/services/database/taskService';
import { useTaskStore } from '@/store/taskStore';
import type { Task } from '@/types';
import { formatFromUTC, formatTime } from '@/utils/dateUtils';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TaskDetailScreen() {
  const { t } = useTranslation(['tasks', 'common', 'errors']);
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
        setError(t('errors:tasks.notFound'));
      }
    } catch (err) {
      setError(t('errors:tasks.loadFailed'));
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
      setError(t('errors:tasks.updateFailed'));
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    
    try {
      await deleteTask(task.id);
      router.back();
    } catch (err) {
      setError(t('errors:tasks.deleteFailed'));
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message={t('tasks:detail.title')} />;
  }

  if (error || !task) {
    return (
      <ErrorMessage
        message={error || t('errors:tasks.notFound')}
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
              {t('tasks:detail.description')}
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {task.description}
            </Text>
          </View>
        )}

        {/* Schedule */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('tasks:detail.schedule')}
          </Text>
          <View style={styles.scheduleRow}>
            <MaterialCommunityIcons
              name="calendar-start"
              size={20}
              color={theme.colors.primary}
            />
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginLeft: spacing.sm }}>
              {formatFromUTC(task.startDate, 'EEEE, MMMM d, yyyy')}
              {task.startTime && ` at ${formatTime(task.startTime)}`}
            </Text>
          </View>
          
          {task.completedAt && (
            <View style={[styles.scheduleRow, { marginTop: spacing.sm }]}>
              <MaterialCommunityIcons
                name="check-circle"
                size={20}
                color={theme.colors.primary}
              />
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginLeft: spacing.sm }}>
                {t('tasks:status.completed')} {formatFromUTC(task.completedAt)}
              </Text>
            </View>
          )}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            onPress={() => router.push(`/task/edit/${task.id}` as any)}
            variant="filled"
            style={styles.actionButton}>
            {t('tasks:detail.editButton')}
          </Button>
          
          <Button
            onPress={handleToggle}
            variant="outlined"
            style={styles.actionButton}>
            {task.status === 'completed' ? t('tasks:status.markIncomplete') : t('tasks:status.markComplete')}
          </Button>
          
          <Button
            onPress={handleDelete}
            variant="outlined"
            style={styles.actionButton}>
            {t('tasks:detail.deleteButton')}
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
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
