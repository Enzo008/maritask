/**
 * SearchModal Component
 * Global search modal for tasks
 */

import React, { useCallback } from 'react';
import { StyleSheet, View, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, IconButton, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { Task, TaskWithCategory } from '@/types';
import { SearchBar } from '../ui/SearchBar';
import { TaskList } from '../tasks/TaskList';
import { useSearch } from '@/hooks/useSearch';

export interface SearchModalProps {
  visible: boolean;
  onDismiss: () => void;
  tasks: Task[] | TaskWithCategory[];
  onTaskPress: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete?: (id: string) => void;
  showCategory?: boolean;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  visible,
  onDismiss,
  tasks,
  onTaskPress,
  onToggle,
  onDelete,
  showCategory = true,
}) => {
  const theme = useTheme();
  const { searchQuery, setSearchQuery, filteredTasks, clearSearch } = useSearch(tasks);

  const handleDismiss = useCallback(() => {
    clearSearch();
    onDismiss();
  }, [clearSearch, onDismiss]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleDismiss}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        edges={['top']}
      >
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Header */}
          <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
            <IconButton
              icon="arrow-left"
              size={24}
              onPress={handleDismiss}
              iconColor={theme.colors.onSurface}
            />
            <Text
              variant="titleLarge"
              style={[styles.title, { color: theme.colors.onSurface }]}
            >
              Search Tasks
            </Text>
            <View style={styles.placeholder} />
          </View>

          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by title, description, or category..."
            autoFocus={true}
            onClear={clearSearch}
          />

          {/* Results */}
          <View style={styles.results}>
            {searchQuery.trim() && (
              <View style={styles.resultHeader}>
                <Text
                  variant="labelMedium"
                  style={{ color: theme.colors.onSurfaceVariant }}
                >
                  {filteredTasks.length} {filteredTasks.length === 1 ? 'result' : 'results'}
                </Text>
              </View>
            )}

            <TaskList
              tasks={filteredTasks}
              onToggle={onToggle}
              onPress={onTaskPress}
              {...(onDelete && { onDelete })}
              showCategory={showCategory}
              emptyTitle={searchQuery.trim() ? 'No tasks found' : 'Start typing to search'}
              emptyDescription={
                searchQuery.trim()
                  ? 'Try different keywords or check your filters'
                  : 'Search by title, description, or category'
              }
              contentContainerStyle={styles.listContent}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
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
    width: 48,
  },
  results: {
    flex: 1,
  },
  resultHeader: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
});

export default SearchModal;
