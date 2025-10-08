/**
 * FiltersModal Component
 * Modal for filtering tasks by category, priority, and status
 */

import React from 'react';
import { StyleSheet, View, Modal, ScrollView } from 'react-native';
import { Text, IconButton, Button, Divider, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { Category, TaskPriority, TaskStatus } from '@/types';
import { FilterChip } from './FilterChip';

export interface FiltersModalProps {
  visible: boolean;
  onDismiss: () => void;
  categories: Category[];
  selectedCategories: string[];
  selectedPriorities: TaskPriority[];
  selectedStatuses: TaskStatus[];
  onToggleCategory: (categoryId: string) => void;
  onTogglePriority: (priority: TaskPriority) => void;
  onToggleStatus: (status: TaskStatus) => void;
  onClearFilters: () => void;
  onApplyFilters: () => void;
}

const PRIORITIES: { value: TaskPriority; label: string; icon: string }[] = [
  { value: 1, label: 'Low', icon: 'arrow-down' },
  { value: 2, label: 'Medium', icon: 'minus' },
  { value: 3, label: 'High', icon: 'arrow-up' },
  { value: 4, label: 'Critical', icon: 'alert' },
];

const STATUSES: { value: TaskStatus; label: string; icon: string }[] = [
  { value: 'todo', label: 'To Do', icon: 'circle-outline' },
  { value: 'in_progress', label: 'In Progress', icon: 'progress-clock' },
  { value: 'completed', label: 'Completed', icon: 'check-circle' },
  { value: 'archived', label: 'Archived', icon: 'archive' },
];

export const FiltersModal: React.FC<FiltersModalProps> = ({
  visible,
  onDismiss,
  categories,
  selectedCategories,
  selectedPriorities,
  selectedStatuses,
  onToggleCategory,
  onTogglePriority,
  onToggleStatus,
  onClearFilters,
  onApplyFilters,
}) => {
  const theme = useTheme();

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedPriorities.length > 0 ||
    selectedStatuses.length > 0;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onDismiss}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        edges={['top']}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
          <IconButton
            icon="close"
            size={24}
            onPress={onDismiss}
            iconColor={theme.colors.onSurface}
          />
          <Text
            variant="titleLarge"
            style={[styles.title, { color: theme.colors.onSurface }]}
          >
            Filters
          </Text>
          {hasActiveFilters && (
            <Button
              mode="text"
              onPress={onClearFilters}
              textColor={theme.colors.primary}
            >
              Clear
            </Button>
          )}
          {!hasActiveFilters && <View style={styles.placeholder} />}
        </View>

        <ScrollView style={styles.content}>
          {/* Categories Section */}
          <View style={styles.section}>
            <Text
              variant="titleMedium"
              style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
            >
              Categories
            </Text>
            <View style={styles.chipContainer}>
              {categories.map((category) => (
                <FilterChip
                  key={category.id}
                  label={category.name}
                  selected={selectedCategories.includes(category.id)}
                  onPress={() => onToggleCategory(category.id)}
                  icon={category.icon}
                />
              ))}
            </View>
          </View>

          <Divider style={styles.divider} />

          {/* Priority Section */}
          <View style={styles.section}>
            <Text
              variant="titleMedium"
              style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
            >
              Priority
            </Text>
            <View style={styles.chipContainer}>
              {PRIORITIES.map((priority) => (
                <FilterChip
                  key={priority.value}
                  label={priority.label}
                  selected={selectedPriorities.includes(priority.value)}
                  onPress={() => onTogglePriority(priority.value)}
                  icon={priority.icon}
                />
              ))}
            </View>
          </View>

          <Divider style={styles.divider} />

          {/* Status Section */}
          <View style={styles.section}>
            <Text
              variant="titleMedium"
              style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
            >
              Status
            </Text>
            <View style={styles.chipContainer}>
              {STATUSES.map((status) => (
                <FilterChip
                  key={status.value}
                  label={status.label}
                  selected={selectedStatuses.includes(status.value)}
                  onPress={() => onToggleStatus(status.value)}
                  icon={status.icon}
                />
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={[styles.footer, { backgroundColor: theme.colors.surface }]}>
          <Button
            mode="contained"
            onPress={onApplyFilters}
            style={styles.applyButton}
          >
            Apply Filters
          </Button>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    flex: 1,
    ...typography.titleLarge,
  },
  placeholder: {
    width: 80,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: spacing.md,
  },
  sectionTitle: {
    ...typography.titleMedium,
    marginBottom: spacing.sm,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  divider: {
    marginVertical: spacing.sm,
  },
  footer: {
    padding: spacing.md,
    elevation: 8,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  applyButton: {
    borderRadius: 8,
  },
});

export default FiltersModal;
