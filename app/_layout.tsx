// app/_layout.tsx
import { darkTheme, lightTheme } from '@/constants/themes';
import '@/i18n'; // Initialize i18n
import { NotificationService } from '@/services/notifications/notificationService';
import { useThemeStore } from '@/store/themeStore';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  const { t } = useTranslation(['tasks', 'common']);
  const isDark = useThemeStore((state) => state.isDark);
  const theme = isDark ? darkTheme : lightTheme;

  // Request notification permissions on app start
  useEffect(() => {
    const requestPermissions = async () => {
      try {
        const status = await NotificationService.requestPermissions();
        if (status.granted) {
          console.log('✅ Notification permissions granted');
        } else {
          console.log('❌ Notification permissions denied');
        }
      } catch (error) {
        console.error('Error requesting notification permissions:', error);
      }
    };

    requestPermissions();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider theme={theme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: theme.colors.surface,
            },
            headerTintColor: theme.colors.onSurface,
            contentStyle: {
              backgroundColor: theme.colors.background,
            },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          <Stack.Screen name="task/[id]" options={{ title: t('tasks:detail.title') }} />
          <Stack.Screen name="task/create" options={{ title: t('tasks:create.title') }} />
          <Stack.Screen name="task/edit/[id]" options={{ title: t('tasks:edit.title') }} />
          <Stack.Screen name="category/create" options={{ title: t('common:categories.new') }} />
          <Stack.Screen name="category/edit/[id]" options={{ title: t('common:categories.edit') }} />
        </Stack>
      </PaperProvider>
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
