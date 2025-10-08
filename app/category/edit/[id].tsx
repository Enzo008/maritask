/**
 * Edit Category Screen
 * Form to edit an existing category
 */

import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Pressable, Alert } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { getCategoryById } from '@/services/database/categoryService';
import { useCategoryStore } from '@/store/categoryStore';
import { Button, Input, LoadingSpinner, ErrorMessage, Card } from '@/components/ui';
import { spacing } from '@/constants/spacing';
import { iconSize } from '@/constants/dimensions';
import { CATEGORY_ICONS, CATEGORY_COLOR_PALETTE } from '@/types';

export default function EditCategoryScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const updateCategory = useCategoryStore((state) => state.updateCategory);
  const deleteCategory = useCategoryStore((state) => state.deleteCategory);

  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>(CATEGORY_COLOR_PALETTE[0]);
  const [selectedIcon, setSelectedIcon] = useState<string>(CATEGORY_ICONS[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategory();
  }, [id]);

  const loadCategory = async () => {
    if (!id) return;

    setLoading(true);
    try {
      const category = await getCategoryById(id);
      if (category) {
        setName(category.name);
        setSelectedColor(category.color);
        setSelectedIcon(category.icon);
      } else {
        setError('Category not found');
      }
    } catch (err) {
      setError('Failed to load category');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Category name is required');
      return;
    }

    if (!id) return;

    setSaving(true);
    setError('');

    try {
      await updateCategory(id, {
        name: name.trim(),
        color: selectedColor,
        icon: selectedIcon,
      });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!id) return;

    Alert.alert(
      'Delete Category',
      'Are you sure you want to delete this category? Tasks in this category will not be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCategory(id);
              router.back();
            } catch (err) {
              setError('Failed to delete category');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading category..." />;
  }

  if (error && !name) {
    return <ErrorMessage message={error} onRetry={loadCategory} />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView style={styles.content}>
        <Text variant="headlineMedium" style={styles.title}>
          Edit Category
        </Text>

        {/* Category Name */}
        <Input
          label="Category Name"
          value={name}
          onChangeText={setName}
          placeholder="Enter category name"
          required
          error={error}
          maxLength={50}
        />

        {/* Color Selector */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Color
          </Text>
          <View style={styles.colorGrid}>
            {CATEGORY_COLOR_PALETTE.map((color) => (
              <Pressable
                key={color}
                style={[
                  styles.colorOption,
                  { backgroundColor: color },
                  selectedColor === color && styles.colorSelected,
                ]}
                onPress={() => setSelectedColor(color as string)}>
                {selectedColor === color && (
                  <MaterialCommunityIcons
                    name="check"
                    size={iconSize.md}
                    color="#FFFFFF"
                  />
                )}
              </Pressable>
            ))}
          </View>
        </View>

        {/* Icon Selector */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Icon
          </Text>
          <View style={styles.iconGrid}>
            {CATEGORY_ICONS.map((icon) => (
              <Pressable
                key={icon}
                style={[
                  styles.iconOption,
                  {
                    backgroundColor: selectedIcon === icon
                      ? `${selectedColor}20`
                      : theme.colors.surfaceVariant,
                    borderColor: selectedIcon === icon
                      ? selectedColor
                      : 'transparent',
                  },
                ]}
                onPress={() => setSelectedIcon(icon)}>
                <MaterialCommunityIcons
                  name={icon as any}
                  size={iconSize.lg}
                  color={selectedIcon === icon ? selectedColor : theme.colors.onSurfaceVariant}
                />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Preview */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Preview
          </Text>
          <Card variant="elevated" style={styles.preview}>
            <View style={styles.previewContent}>
              <View style={[styles.previewIcon, { backgroundColor: `${selectedColor}20` }]}>
                <MaterialCommunityIcons
                  name={selectedIcon as any}
                  size={iconSize.xl}
                  color={selectedColor}
                />
              </View>
              <Text variant="titleLarge" style={styles.previewText}>
                {name || 'Category Name'}
              </Text>
            </View>
          </Card>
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

        {/* Delete Button */}
        <View style={styles.deleteButton}>
          <Button
            onPress={handleDelete}
            variant="outlined"
            textStyle={{ color: theme.colors.error }}
            style={{ borderColor: theme.colors.error }}>
            Delete Category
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
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colorOption: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorSelected: {
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  iconOption: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  preview: {
    padding: spacing.lg,
  },
  previewContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  previewIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewText: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  button: {
    flex: 1,
  },
  deleteButton: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
});
