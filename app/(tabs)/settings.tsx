import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Text, useTheme, List, Switch, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeStore } from '@/store/themeStore';
import { spacing } from '@/constants/spacing';

export default function SettingsScreen() {
  const theme = useTheme();
  const isDark = useThemeStore((state) => state.isDark);
  const mode = useThemeStore((state) => state.mode);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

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
