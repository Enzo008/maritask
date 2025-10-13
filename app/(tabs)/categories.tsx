import { Card, EmptyState, LoadingSpinner } from '@/components/ui';
import { iconSize } from '@/constants/dimensions';
import { spacing } from '@/constants/spacing';
import { useCategoryStore } from '@/store/categoryStore';
import type { CategoryWithCount } from '@/types';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';
import { FAB, Snackbar, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CategoriesScreen() {
  const { t } = useTranslation(['tasks', 'common']);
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
              {item.taskCount} {item.taskCount === 1 ? t('tasks:title').slice(0, -1).toLowerCase() : t('tasks:title').toLowerCase()}
            </Text>
            {item.activeCount > 0 && (
              <>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {' • '}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.primary }}>
                  {item.activeCount} {t('tasks:list.pending').toLowerCase()}
                </Text>
              </>
            )}
          </View>
        </View>

        {/* Default badge */}
        {item.isDefault && (
          <View style={[styles.defaultBadge, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {t('common:categories.default')}
            </Text>
          </View>
        )}
      </View>
    </Card>
  ), [theme, handleCategoryPress]);

  if (loading && categories.length === 0) {
    return <LoadingSpinner fullScreen message={t('tasks:categories')} />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          {t('tasks:categories')}
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {t('tasks:list.emptyDescription')}
        </Text>
      </View>

      {/* Categories List */}
      {categories.length === 0 ? (
        <EmptyState
          icon="folder-multiple"
          title={t('common:empty.title')}
          description={t('common:empty.description')}
          actionLabel={t('common:actions.create')}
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
        label={t('common:actions.create')}
      />

      {/* Error Snackbar */}
      <Snackbar
        visible={!!error}
        onDismiss={clearError}
        duration={3000}
        action={{
          label: t('common:actions.dismiss'),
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
