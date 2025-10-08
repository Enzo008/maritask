import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Text, useTheme, List, Switch, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeStore } from '@/store/themeStore';
import { useTaskStore } from '@/store/taskStore';
import { useCategoryStore } from '@/store/categoryStore';
import { spacing } from '@/constants/spacing';

export default function SettingsScreen() {
  const theme = useTheme();
  const isDark = useThemeStore((state) => state.isDark);
  const mode = useThemeStore((state) => state.mode);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  
  const tasks = useTaskStore((state) => state.tasks);
  const categories = useCategoryStore((state) => state.categories);
  
  const taskCount = tasks.length;
  const categoryCount = categories.length;
  const completedCount = tasks.filter(t => t.status === 'completed').length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text variant="headlineMedium" style={styles.title}>
            Settings
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Customize your app experience
          </Text>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Appearance
          </Text>
          
          <List.Item
            title="Dark Mode"
            description={`Current: ${mode === 'system' ? 'System' : isDark ? 'Dark' : 'Light'}`}
            left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
            right={() => (
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                color={theme.colors.primary}
              />
            )}
          />
        </View>

        <Divider />

        {/* About Section */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            About
          </Text>
          
          <List.Item
            title="Version"
            description="1.0.0"
            left={(props) => <List.Icon {...props} icon="information" />}
          />
          
          <List.Item
            title="Task Manager"
            description="A simple and elegant task management app"
            left={(props) => <List.Icon {...props} icon="checkbox-marked" />}
          />
        </View>

        <Divider />

        {/* Statistics */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Statistics
          </Text>
          
          <List.Item
            title="Total Tasks"
            description={`${taskCount} tasks created`}
            left={(props) => <List.Icon {...props} icon="checkbox-marked-circle" />}
          />
          
          <List.Item
            title="Completed Tasks"
            description={`${completedCount} tasks completed`}
            left={(props) => <List.Icon {...props} icon="check-circle" />}
          />
          
          <List.Item
            title="Categories"
            description={`${categoryCount} categories`}
            left={(props) => <List.Icon {...props} icon="folder" />}
          />
        </View>

        <Divider />

        {/* Database Info */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Database
          </Text>
          
          <List.Item
            title="Storage"
            description="SQLite local database"
            left={(props) => <List.Icon {...props} icon="database" />}
          />
          
          <List.Item
            title="Data Export"
            description="Export your data (Coming soon)"
            left={(props) => <List.Icon {...props} icon="export" />}
            disabled
          />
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
  },
  header: {
    padding: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    marginBottom: spacing.xs,
  },
  section: {
    paddingVertical: spacing.sm,
  },
  sectionTitle: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
