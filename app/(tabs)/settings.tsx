import { spacing } from '@/constants/spacing';
import { getDatabase } from '@/services/database/connection';
import { NotificationService } from '@/services/notifications/notificationService';
import { useCategoryStore } from '@/store/categoryStore';
import { useTaskStore } from '@/store/taskStore';
import { useThemeStore } from '@/store/themeStore';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Dialog, Divider, List, Portal, Switch, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation(['settings', 'common']);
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
            {t('settings:title')}
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {t('settings:subtitle')}
          </Text>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('settings:appearance.title')}
          </Text>
          
          <List.Item
            title={t('settings:appearance.darkMode')}
            description={t('settings:appearance.current', { 
              mode: mode === 'system' ? t('settings:appearance.system') : isDark ? t('settings:appearance.dark') : t('settings:appearance.light')
            })}
            left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
            right={() => (
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                color={theme.colors.primary}
              />
            )}
          />
          
          <List.Item
            title={t('settings:appearance.language')}
            description={i18n.language === 'es' ? t('settings:language.spanish') : t('settings:language.english')}
            left={(props) => <List.Icon {...props} icon="translate" />}
            onPress={handleChangeLanguage}
          />
        </View>

        <Divider />

        {/* Notifications Section */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('settings:notifications.title')}
          </Text>
          
          <List.Item
            title={t('settings:notifications.test')}
            description={t('settings:notifications.testDescription')}
            left={(props) => <List.Icon {...props} icon="bell-ring" />}
            onPress={handleTestNotification}
          />
          
          <List.Item
            title={t('settings:notifications.instant')}
            description={t('settings:notifications.instantDescription')}
            left={(props) => <List.Icon {...props} icon="bell-alert" />}
            onPress={handleInstantNotification}
          />
          
          <List.Item
            title={t('settings:notifications.viewScheduled')}
            description={t('settings:notifications.viewScheduledDescription')}
            left={(props) => <List.Icon {...props} icon="clock-alert-outline" />}
            onPress={handleViewScheduled}
          />
        </View>

        <Divider />

        {/* About Section */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('settings:about.title')}
          </Text>
          
          <List.Item
            title={t('settings:about.version')}
            description="1.0.0"
            left={(props) => <List.Icon {...props} icon="information" />}
          />
          
          <List.Item
            title={t('common:app.name')}
            description={t('settings:about.description')}
            left={(props) => <List.Icon {...props} icon="checkbox-marked" />}
          />
        </View>

        <Divider />

        {/* Statistics */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('settings:statistics.title')}
          </Text>
          
          <List.Item
            title={t('settings:statistics.totalTasks')}
            description={t('settings:statistics.tasksCreated', { count: taskCount })}
            left={(props) => <List.Icon {...props} icon="checkbox-marked-circle" />}
          />
          
          <List.Item
            title={t('settings:statistics.completedTasks')}
            description={t('settings:statistics.tasksCompleted', { count: completedCount })}
            left={(props) => <List.Icon {...props} icon="check-circle" />}
          />
          
          <List.Item
            title={t('settings:statistics.categories')}
            description={t('settings:statistics.categoriesCount', { count: categoryCount })}
            left={(props) => <List.Icon {...props} icon="folder" />}
          />
        </View>

        <Divider />

        {/* Database Info */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('settings:database.title')}
          </Text>
          
          <List.Item
            title={t('settings:database.storage')}
            description={t('settings:database.storageDescription')}
            left={(props) => <List.Icon {...props} icon="database" />}
          />
          
          <List.Item
            title={t('settings:database.export')}
            description={t('settings:database.exportDescription')}
            left={(props) => <List.Icon {...props} icon="export" />}
            disabled
          />
          
          <List.Item
            title={t('settings:database.reset')}
            description={t('settings:database.resetDescription')}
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
          <Dialog.Title>{t('settings:database.resetConfirm')}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              {t('settings:database.resetMessage')}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowResetDialog(false)}>{t('common:actions.cancel')}</Button>
            <Button 
              onPress={handleResetData} 
              loading={resetting}
              textColor={theme.colors.error}
            >
              {t('common:actions.confirm')}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
  
  function handleChangeLanguage() {
    Alert.alert(
      t('settings:language.select'),
      '',
      [
        {
          text: t('settings:language.english'),
          onPress: () => i18n.changeLanguage('en'),
        },
        {
          text: t('settings:language.spanish'),
          onPress: () => i18n.changeLanguage('es'),
        },
        {
          text: t('common:actions.cancel'),
          style: 'cancel',
        },
      ]
    );
  }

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
      Alert.alert(t('common:actions.done'), t('settings:database.resetSuccess'));
    } catch (error) {
      console.error('Reset error:', error);
      Alert.alert(t('errors:generic'), t('settings:database.resetError'));
    } finally {
      setResetting(false);
    }
  }
  
  async function handleTestNotification() {
    try {
      const hasPermission = await NotificationService.hasPermissions();
      if (!hasPermission) {
        Alert.alert(
          t('settings:notifications.permissionsRequired'),
          t('settings:notifications.permissionsMessage'),
          [{ text: 'OK' }]
        );
        return;
      }
      
      await NotificationService.sendTestNotification();
      Alert.alert(
        t('settings:notifications.testScheduled'),
        t('settings:notifications.testMessage'),
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Test notification error:', error);
      Alert.alert(t('errors:generic'), t('errors:notifications.sendFailed'));
    }
  }
  
  async function handleInstantNotification() {
    try {
      const hasPermission = await NotificationService.hasPermissions();
      if (!hasPermission) {
        Alert.alert(
          t('settings:notifications.permissionsRequired'),
          t('settings:notifications.permissionsMessage'),
          [{ text: 'OK' }]
        );
        return;
      }
      
      await NotificationService.sendInstantNotification(
        '⚡ ' + t('settings:notifications.instant'),
        t('settings:notifications.instantMessage')
      );
      Alert.alert(
        t('settings:notifications.instantSent'),
        t('settings:notifications.instantMessage'),
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Instant notification error:', error);
      Alert.alert(t('errors:generic'), t('errors:notifications.sendFailed'));
    }
  }
  
  async function handleViewScheduled() {
    try {
      const scheduled = await NotificationService.getAllScheduledNotifications();
      
      if (scheduled.length === 0) {
        Alert.alert(
          t('settings:notifications.noScheduled'),
          t('settings:notifications.noScheduledMessage'),
          [{ text: 'OK' }]
        );
        return;
      }
      
      const message = scheduled.map((notif, index) => {
        const trigger = notif.trigger as any;
        const date = trigger.value 
          ? new Date(trigger.value).toLocaleString(i18n.language === 'es' ? 'es-ES' : 'en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })
          : 'Unknown';
        return `${index + 1}. ${notif.content.title}\n   Scheduled: ${date}`;
      }).join('\n\n');
      
      Alert.alert(
        t('settings:notifications.scheduledCount', { count: scheduled.length }),
        message,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('View scheduled error:', error);
      Alert.alert(t('errors:generic'), t('errors:notifications.scheduleFailed'));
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
