/**
 * Edit Task Screen
 * Form to edit an existing task
 */

import { Button, ErrorMessage, Input, LoadingSpinner } from '@/components/ui';
import { iconSize } from '@/constants/dimensions';
import { spacing } from '@/constants/spacing';
import { getTaskById } from '@/services/database/taskService';
import { useCategoryStore } from '@/store/categoryStore';
import { useTaskStore } from '@/store/taskStore';
import type { TaskPriority, UpdateTaskInput } from '@/types';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format, parseISO } from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EditTaskScreen() {
  const { t, i18n } = useTranslation(['tasks', 'common', 'errors']);
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const updateTask = useTaskStore((state) => state.updateTask);
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);

  // Get date-fns locale based on current language
  const dateLocale = useMemo(() => i18n.language === 'es' ? es : enUS, [i18n.language]);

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
        setDueDate(task.startDate ? parseISO(task.startDate) : new Date());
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
      setError(t('errors:tasks.titleRequired'));
      return;
    }

    if (!id) return;

    setSaving(true);
    setError('');

    try {
      const updates: UpdateTaskInput = {
        title: title.trim(),
        description: description.trim() || null,
        startDate: format(dueDate, 'yyyy-MM-dd'),
        priority: priority,
        categoryId: selectedCategoryId,
      };

      await updateTask(id, updates);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors:tasks.updateFailed'));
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
    return <LoadingSpinner fullScreen message={t('tasks:edit.loading')} />;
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

          <Input
            label={t('tasks:edit.titleLabel')}
            value={title}
            onChangeText={setTitle}
            placeholder={t('tasks:edit.titlePlaceholder')}
            required
            error={error}
            maxLength={255}
          />

          <Input
            label={t('tasks:edit.descriptionLabel')}
            value={description}
            onChangeText={setDescription}
            placeholder={t('tasks:edit.descriptionPlaceholder')}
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

          {/* Due Date */}
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('tasks:form.dueDate')}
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
              onPress={handleSave}
              variant="filled"
              loading={saving}
              disabled={saving}
              style={styles.button}>
              {t('tasks:edit.button')}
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
