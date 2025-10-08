// app/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { lightTheme, darkTheme } from '@/constants/themes';
import { useThemeStore } from '@/store/themeStore';
import { NotificationService } from '@/services/notifications/notificationService';

export default function RootLayout() {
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
          <Stack.Screen name="task/[id]" options={{ title: 'Task Details' }} />
          <Stack.Screen name="task/create" options={{ title: 'New Task' }} />
          <Stack.Screen name="task/edit/[id]" options={{ title: 'Edit Task' }} />
        </Stack>
      </PaperProvider>
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
