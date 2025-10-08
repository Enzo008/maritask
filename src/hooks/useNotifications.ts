/**
 * useNotifications Hook
 * Hook for managing notifications with permissions
 */

import { useState, useEffect, useCallback } from 'react';
import { NotificationService, NotificationPermissionStatus } from '@/services/notifications/notificationService';
import { TaskNotificationService } from '@/services/notifications/taskNotificationService';
import type { Task } from '@/types';

export interface UseNotificationsResult {
  permissionStatus: NotificationPermissionStatus | null;
  loading: boolean;
  requestPermissions: () => Promise<boolean>;
  scheduleTaskNotification: (task: Task) => Promise<string | null>;
  cancelTaskNotification: (notificationId: string) => Promise<void>;
  rescheduleTaskNotification: (task: Task, oldNotificationId?: string) => Promise<string | null>;
  hasPermissions: boolean;
}

export const useNotifications = (): UseNotificationsResult => {
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermissionStatus | null>(null);
  const [loading, setLoading] = useState(false);

  // Check permissions on mount
  useEffect(() => {
    checkPermissions();
  }, []);

  // Set up notification listeners
  useEffect(() => {
    const notificationListener = NotificationService.addNotificationReceivedListener(
      (notification) => {
        console.log('Notification received:', notification);
      }
    );

    const responseListener = NotificationService.addNotificationResponseReceivedListener(
      (response) => {
        console.log('Notification response:', response);
        const data = response.notification.request.content.data;
        if (data.taskId) {
          console.log('Navigate to task:', data.taskId);
        }
      }
    );

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);

  const checkPermissions = async () => {
    try {
      const hasPerms = await NotificationService.hasPermissions();
      if (hasPerms) {
        const status = await NotificationService.requestPermissions();
        setPermissionStatus(status);
      }
    } catch (error) {
      console.error('Error checking permissions:', error);
    }
  };

  const requestPermissions = useCallback(async (): Promise<boolean> => {
    try {
      setLoading(true);
      const status = await NotificationService.requestPermissions();
      setPermissionStatus(status);
      return status.granted;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const scheduleTaskNotification = useCallback(async (task: Task): Promise<string | null> => {
    try {
      return await TaskNotificationService.scheduleTaskNotification(task);
    } catch (error) {
      console.error('Error scheduling task notification:', error);
      return null;
    }
  }, []);

  const cancelTaskNotification = useCallback(async (notificationId: string): Promise<void> => {
    try {
      await TaskNotificationService.cancelTaskNotification(notificationId);
    } catch (error) {
      console.error('Error canceling task notification:', error);
    }
  }, []);

  const rescheduleTaskNotification = useCallback(
    async (task: Task, oldNotificationId?: string): Promise<string | null> => {
      try {
        return await TaskNotificationService.rescheduleTaskNotification(task, oldNotificationId);
      } catch (error) {
        console.error('Error rescheduling task notification:', error);
        return null;
      }
    },
    []
  );

  return {
    permissionStatus,
    loading,
    requestPermissions,
    scheduleTaskNotification,
    cancelTaskNotification,
    rescheduleTaskNotification,
    hasPermissions: permissionStatus?.granted || false,
  };
};
