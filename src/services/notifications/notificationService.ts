/**
 * Notification Service
 * Handles all notification operations
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationPermissionStatus {
  granted: boolean;
  canAskAgain: boolean;
  ios?: {
    status: Notifications.IosAuthorizationStatus;
    allowsAlert: boolean;
    allowsSound: boolean;
    allowsBadge: boolean;
  };
}

export interface ScheduleNotificationInput {
  title: string;
  body: string;
  data?: Record<string, any>;
  trigger: Notifications.NotificationTriggerInput;
}

export class NotificationService {
  /**
   * Request notification permissions
   */
  static async requestPermissions(): Promise<NotificationPermissionStatus> {
    try {

      // Get current permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Request if not determined
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      const granted = finalStatus === 'granted';

      // Get detailed iOS permissions if available
      if (Platform.OS === 'ios') {
        const iosSettings = await Notifications.getPermissionsAsync();
        return {
          granted,
          canAskAgain: iosSettings.canAskAgain,
          ios: {
            status: iosSettings.ios?.status || 0,
            allowsAlert: iosSettings.ios?.allowsAlert || false,
            allowsSound: iosSettings.ios?.allowsSound || false,
            allowsBadge: iosSettings.ios?.allowsBadge || false,
          },
        };
      }

      return {
        granted,
        canAskAgain: true,
      };
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      throw new Error('Failed to request notification permissions');
    }
  }

  /**
   * Check if permissions are granted
   */
  static async hasPermissions(): Promise<boolean> {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error checking notification permissions:', error);
      return false;
    }
  }

  /**
   * Schedule a notification
   */
  static async scheduleNotification(
    input: ScheduleNotificationInput
  ): Promise<string> {
    try {
      const hasPermission = await this.hasPermissions();
      if (!hasPermission) {
        throw new Error('Notification permissions not granted');
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: input.title,
          body: input.body,
          data: input.data || {},
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: input.trigger,
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      throw new Error('Failed to schedule notification');
    }
  }

  /**
   * Schedule notification for specific date/time
   */
  static async scheduleNotificationForDate(
    title: string,
    body: string,
    date: Date,
    data?: Record<string, any>
  ): Promise<string> {
    return this.scheduleNotification({
      title,
      body,
      ...(data && { data }),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
      } as Notifications.DateTriggerInput,
    });
  }

  /**
   * Schedule daily notification
   */
  static async scheduleDailyNotification(
    title: string,
    body: string,
    hour: number,
    minute: number,
    data?: Record<string, any>
  ): Promise<string> {
    return this.scheduleNotification({
      title,
      body,
      ...(data && { data }),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
        hour,
        minute,
        repeats: true,
      } as Notifications.CalendarTriggerInput,
    });
  }

  /**
   * Cancel a scheduled notification
   */
  static async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
      throw new Error('Failed to cancel notification');
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  static async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling all notifications:', error);
      throw new Error('Failed to cancel all notifications');
    }
  }

  /**
   * Get all scheduled notifications
   */
  static async getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  /**
   * Dismiss a notification
   */
  static async dismissNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.dismissNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error dismissing notification:', error);
    }
  }

  /**
   * Dismiss all notifications
   */
  static async dismissAllNotifications(): Promise<void> {
    try {
      await Notifications.dismissAllNotificationsAsync();
    } catch (error) {
      console.error('Error dismissing all notifications:', error);
    }
  }

  /**
   * Set badge count (iOS)
   */
  static async setBadgeCount(count: number): Promise<void> {
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (error) {
      console.error('Error setting badge count:', error);
    }
  }

  /**
   * Get badge count (iOS)
   */
  static async getBadgeCount(): Promise<number> {
    try {
      return await Notifications.getBadgeCountAsync();
    } catch (error) {
      console.error('Error getting badge count:', error);
      return 0;
    }
  }

  /**
   * Add notification received listener
   */
  static addNotificationReceivedListener(
    listener: (notification: Notifications.Notification) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationReceivedListener(listener);
  }

  /**
   * Add notification response listener (when user taps notification)
   */
  static addNotificationResponseReceivedListener(
    listener: (response: Notifications.NotificationResponse) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationResponseReceivedListener(listener);
  }

  /**
   * Send an immediate test notification (for debugging)
   */
  static async sendTestNotification(): Promise<string> {
    try {
      const hasPermission = await this.hasPermissions();
      if (!hasPermission) {
        throw new Error('Notification permissions not granted');
      }

      // Schedule notification to trigger in 2 seconds
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔔 Test Notification',
          body: 'If you see this, notifications are working correctly!',
          data: { type: 'test' },
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 2,
        } as Notifications.TimeIntervalTriggerInput,
      });

      console.log('✅ Test notification scheduled:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('Error sending test notification:', error);
      throw new Error('Failed to send test notification');
    }
  }

  /**
   * Send an instant notification (triggers immediately)
   */
  static async sendInstantNotification(
    title: string,
    body: string,
    data?: Record<string, any>
  ): Promise<string> {
    try {
      const hasPermission = await this.hasPermissions();
      if (!hasPermission) {
        throw new Error('Notification permissions not granted');
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: data || {},
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // null trigger = immediate
      });

      console.log('✅ Instant notification sent:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('Error sending instant notification:', error);
      throw new Error('Failed to send instant notification');
    }
  }
}

export default NotificationService;
