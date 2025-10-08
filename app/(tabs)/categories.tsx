import React, { useCallback } from 'react';
import { StyleSheet, View, FlatList } from 'react-native';
import { Text, FAB, useTheme, Snackbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useCategoryStore } from '@/store/categoryStore';
import { Card, LoadingSpinner, EmptyState } from '@/components/ui';
import { spacing } from '@/constants/spacing';
import { iconSize } from '@/constants/dimensions';
import type { CategoryWithCount } from '@/types';

export default function CategoriesScreen() {
  const theme = useTheme();
  const router = useRouter();

  const categories = useCategoryStore((state) => state.categories);
  const loading = useCategoryStore((state) => state.loading);
  const error = useCategoryStore((state) => state.error);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);
  const clearError = useCategoryStore((state) => state.clearError);

  // Fetch categories when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchCategories();
    }, [fetchCategories])
  );

  // Handle category press
  const handleCategoryPress = useCallback((categoryId: string) => {
    // Navigate to tasks filtered by category
    router.push(`/category/${categoryId}` as any);
  }, [router]);

  // Handle create category
  const handleCreateCategory = useCallback(() => {
    router.push('/category/create' as any);
  }, [router]);

  // Render category item
  const renderCategory = useCallback(({ item }: { item: CategoryWithCount }) => (
    <Card
      variant="elevated"
      onPress={() => handleCategoryPress(item.id)}
      style={styles.categoryCard}>
      <View style={styles.categoryContent}>
        {/* Icon and Color */}
        <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
          <MaterialCommunityIcons
            name={item.icon as any}
            size={iconSize.lg}
            color={item.color}
          />
        </View>

        {/* Category Info */}
        <View style={styles.categoryInfo}>
          <Text variant="titleMedium" style={styles.categoryName}>
            {item.name}
          </Text>
          <View style={styles.statsRow}>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {item.taskCount} {item.taskCount === 1 ? 'task' : 'tasks'}
            </Text>
            {item.activeCount > 0 && (
              <>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {' • '}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.primary }}>
                  {item.activeCount} active
                </Text>
              </>
            )}
          </View>
        </View>

        {/* Default badge */}
        {item.isDefault && (
          <View style={[styles.defaultBadge, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
              Default
            </Text>
          </View>
        )}
      </View>
    </Card>
  ), [theme, handleCategoryPress]);

  if (loading && categories.length === 0) {
    return <LoadingSpinner fullScreen message="Loading categories..." />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          Categories
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          Organize your tasks by category
        </Text>
      </View>

      {/* Categories List */}
      {categories.length === 0 ? (
        <EmptyState
          icon="folder-multiple"
          title="No categories yet"
          description="Create categories to organize your tasks"
          actionLabel="Create Category"
          onAction={handleCreateCategory}
        />
      ) : (
        <FlatList
          data={categories}
          renderItem={renderCategory}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB for creating categories */}
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={handleCreateCategory}
        label="New Category"
      />

      {/* Error Snackbar */}
      <Snackbar
        visible={!!error}
        onDismiss={clearError}
        duration={3000}
        action={{
          label: 'Dismiss',
          onPress: clearError,
        }}>
        {error}
      </Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    marginBottom: spacing.xs,
  },
  listContent: {
    padding: spacing.md,
  },
  categoryCard: {
    marginBottom: spacing.sm,
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    marginBottom: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  defaultBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
  },
});
