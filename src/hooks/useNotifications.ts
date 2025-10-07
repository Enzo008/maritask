import * as Notifications from 'expo-notifications';

// TODO: Uncomment when Task type is created in FASE 1.2
// import type { Task } from '@/types';

export const useNotifications = () => {
  const scheduleTaskNotification = async (task: any) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Recordatorio de tarea',
        body: task.title,
        data: { taskId: task.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(task.dueDate),
      },
    });
  };

  return { scheduleTaskNotification };
};
