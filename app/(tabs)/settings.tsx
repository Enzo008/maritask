import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, Alert } from 'react-native';
import { Text, useTheme, List, Switch, Divider, Dialog, Portal, Button } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeStore } from '@/store/themeStore';
import { useTaskStore } from '@/store/taskStore';
import { useCategoryStore } from '@/store/categoryStore';
import { spacing } from '@/constants/spacing';
import { getDatabase } from '@/services/database/connection';

export default function SettingsScreen() {
  const theme = useTheme();
  const isDark = useThemeStore((state) => state.isDark);
  const mode = useThemeStore((state) => state.mode);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  
  const allTasks = useTaskStore((state) => state.allTasks || []);
  const categories = useCategoryStore((state) => state.categories || []);
  const fetchTasksDueToday = useTaskStore((state) => state.fetchTasksDueToday);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);
  
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [resetting, setResetting] = useState(false);
  
  // Use allTasks for statistics (more accurate)
  const taskCount = allTasks.length;
  const categoryCount = categories.length;
  const completedCount = allTasks.filter(t => t.status === 'completed').length;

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
          
          <List.Item
            title="Reset All Data"
            description="Delete all tasks and reset app"
            left={(props) => <List.Icon {...props} icon="delete-alert" color={theme.colors.error} />}
            onPress={() => setShowResetDialog(true)}
            titleStyle={{ color: theme.colors.error }}
          />
        </View>
      </ScrollView>

      {/* Reset Confirmation Dialog */}
      <Portal>
        <Dialog visible={showResetDialog} onDismiss={() => setShowResetDialog(false)}>
          <Dialog.Icon icon="alert" />
          <Dialog.Title>Reset All Data?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              This will permanently delete all tasks. Categories will be reset to defaults. This action cannot be undone.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowResetDialog(false)}>Cancel</Button>
            <Button 
              onPress={handleResetData} 
              loading={resetting}
              textColor={theme.colors.error}
            >
              Reset
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
  
  async function handleResetData() {
    setResetting(true);
    try {
      const db = await getDatabase();
      
      // Delete all tasks
      await db.runAsync('DELETE FROM tasks');
      
      // Reset categories to defaults (delete custom ones)
      await db.runAsync('DELETE FROM categories WHERE is_default = 0');
      
      // Refresh stores
      await Promise.all([
        fetchTasksDueToday(),
        fetchTasks(),
        fetchCategories(),
      ]);
      
      setShowResetDialog(false);
      Alert.alert('Success', 'All data has been reset');
    } catch (error) {
      console.error('Reset error:', error);
      Alert.alert('Error', 'Failed to reset data');
    } finally {
      setResetting(false);
    }
  }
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
