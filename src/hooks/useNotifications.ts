import * as Notifications from 'expo-notifications';
import type { ScheduleNotificationInput } from '@/types';

export const useNotifications = () => {
  const scheduleTaskNotification = async (input: ScheduleNotificationInput) => {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: input.title,
        body: input.body,
        data: { taskId: input.taskId, ...input.data },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: input.scheduledAt,
      },
    });

    return notificationId;
  };

  const cancelTaskNotification = async (notificationId: string) => {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  };

  const cancelAllTaskNotifications = async (taskId: string) => {
    const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
    const taskNotifications = scheduledNotifications.filter(
      (notification) => notification.content.data?.taskId === taskId
    );

    await Promise.all(
      taskNotifications.map((notification) =>
        Notifications.cancelScheduledNotificationAsync(notification.identifier)
      )
    );
  };

  return {
    scheduleTaskNotification,
    cancelTaskNotification,
    cancelAllTaskNotifications,
  };
};
