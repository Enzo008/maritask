/**
 * Create Category Screen
 * Form to create a new category with color and icon selection
 */

import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, Pressable } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useCategoryStore } from '@/store/categoryStore';
import { Button, Input, Card } from '@/components/ui';
import { spacing } from '@/constants/spacing';
import { iconSize } from '@/constants/dimensions';
import type { CreateCategoryInput } from '@/types';
import { CATEGORY_ICONS, CATEGORY_COLOR_PALETTE } from '@/types';

export default function CreateCategoryScreen() {
  const theme = useTheme();
  const router = useRouter();
  const createCategory = useCategoryStore((state) => state.createCategory);

  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>(CATEGORY_COLOR_PALETTE[0]);
  const [selectedIcon, setSelectedIcon] = useState<string>(CATEGORY_ICONS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Category name is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const input: CreateCategoryInput = {
        name: name.trim(),
        color: selectedColor,
        icon: selectedIcon,
        isDefault: false,
      };

      await createCategory(input);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView style={styles.content}>
        <Text variant="headlineMedium" style={styles.title}>
          New Category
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
            onPress={handleCreate}
            variant="filled"
            loading={loading}
            disabled={loading}
            style={styles.button}>
            Create Category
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
    marginBottom: spacing.xl,
  },
  button: {
    flex: 1,
  },
});
