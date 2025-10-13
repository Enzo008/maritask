/**
 * Task Notification Service
 * Handles task-specific notifications
 */

import type { Task } from '@/types';
import { isBefore, subMinutes } from 'date-fns';
import { NotificationService } from './notificationService';

export interface TaskNotificationConfig {
  enabled: boolean;
  reminderMinutes: number[]; // Multiple reminder times in minutes before due date
  soundEnabled: boolean;
}

const DEFAULT_CONFIG: TaskNotificationConfig = {
  enabled: true,
  reminderMinutes: [5, 3], // 5 minutes and 3 minutes before scheduled time
  soundEnabled: true,
};

export class TaskNotificationService {
  private static config: TaskNotificationConfig = DEFAULT_CONFIG;

  /**
   * Set notification configuration
   */
  static setConfig(config: Partial<TaskNotificationConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get current configuration
   */
  static getConfig(): TaskNotificationConfig {
    return { ...this.config };
  }

  /**
   * Schedule multiple notifications for a task (5min and 3min before)
   */
  static async scheduleTaskNotifications(task: Task): Promise<string[]> {
    try {
      if (!this.config.enabled) {
        return [];
      }

      // Need both date and time to schedule
      if (!task.startDate || !task.startTime) {
        return [];
      }

      // IMPORTANT: task.startDate is stored as YYYY-MM-DD (local date, not UTC timestamp)
      // We need to parse it as a local date, not UTC
      const [year, month, day] = task.startDate.split('-').map(Number);
      const scheduledDate = new Date(year, month - 1, day); // Create in local timezone
      
      // Add the time component
      const [hours, minutes] = task.startTime.split(':').map(Number);
      scheduledDate.setHours(hours, minutes, 0, 0);
      
      const notificationIds: string[] = [];
      const now = new Date();

      // Schedule notification for each reminder time
      for (const reminderMinutes of this.config.reminderMinutes) {
        const notificationDate = subMinutes(scheduledDate, reminderMinutes);

        // Only schedule if notification time is in the future
        if (isBefore(notificationDate, now)) {
          console.log(`⏭️ Skipping ${reminderMinutes}min notification (time is in the past)`);
          continue;
        }

        try {
          const notificationId = await NotificationService.scheduleNotificationForDate(
            task.title,
            this.getNotificationBody(task, reminderMinutes),
            notificationDate,
            {
              taskId: task.id,
              type: 'task_reminder',
              reminderMinutes,
            }
          );

          notificationIds.push(notificationId);
          console.log(`✅ Scheduled ${reminderMinutes}min reminder:`, notificationId);
        } catch (error) {
          console.error(`Failed to schedule ${reminderMinutes}min notification:`, error);
        }
      }

      return notificationIds;
    } catch (error) {
      console.error('Error scheduling task notifications:', error);
      return [];
    }
  }

  /**
   * @deprecated Use scheduleTaskNotifications instead
   * Schedule single notification for a task (backwards compatibility)
   */
  static async scheduleTaskNotification(task: Task): Promise<string | null> {
    const ids = await this.scheduleTaskNotifications(task);
    return ids.length > 0 ? ids[0] : null;
  }

  /**
   * Schedule notification for task start time (at exact time)
   */
  static async scheduleTaskStartNotification(task: Task): Promise<string | null> {
    try {
      if (!this.config.enabled || !task.startDate || !task.startTime) {
        return null;
      }

      // Combine startDate and startTime
      const [hours, minutes] = task.startTime.split(':').map(Number);
      const scheduledDate = new Date(task.startDate);
      scheduledDate.setHours(hours, minutes, 0, 0);

      // Don't schedule if time is in the past
      if (isBefore(scheduledDate, new Date())) {
        return null;
      }

      const notificationId = await NotificationService.scheduleNotificationForDate(
        '⏰ Task Starting Now!',
        `Time to start: "${task.title}"`,
        scheduledDate,
        {
          taskId: task.id,
          type: 'task_start',
        }
      );

      return notificationId;
    } catch (error) {
      console.error('Error scheduling task start notification:', error);
      return null;
    }
  }

  /**
   * Cancel multiple notifications for a task
   */
  static async cancelTaskNotifications(notificationIds: string[]): Promise<void> {
    try {
      for (const notificationId of notificationIds) {
        await NotificationService.cancelNotification(notificationId);
      }
      console.log(`🗑️ Cancelled ${notificationIds.length} notifications`);
    } catch (error) {
      console.error('Error canceling task notifications:', error);
    }
  }

  /**
   * @deprecated Use cancelTaskNotifications instead
   * Cancel single notification for a task (backwards compatibility)
   */
  static async cancelTaskNotification(notificationId: string): Promise<void> {
    try {
      await NotificationService.cancelNotification(notificationId);
    } catch (error) {
      console.error('Error canceling task notification:', error);
    }
  }

  /**
   * Reschedule notifications for a task
   */
  static async rescheduleTaskNotifications(
    task: Task,
    oldNotificationIds?: string[]
  ): Promise<string[]> {
    try {
      // Cancel old notifications if exist
      if (oldNotificationIds && oldNotificationIds.length > 0) {
        await this.cancelTaskNotifications(oldNotificationIds);
      }

      // Schedule new notifications
      return await this.scheduleTaskNotifications(task);
    } catch (error) {
      console.error('Error rescheduling task notifications:', error);
      return [];
    }
  }

  /**
   * @deprecated Use rescheduleTaskNotifications instead
   */
  static async rescheduleTaskNotification(
    task: Task,
    oldNotificationId?: string
  ): Promise<string | null> {
    const oldIds = oldNotificationId ? [oldNotificationId] : [];
    const newIds = await this.rescheduleTaskNotifications(task, oldIds);
    return newIds.length > 0 ? newIds[0] : null;
  }

  /**
   * Schedule notifications for multiple tasks
   */
  static async scheduleMultipleTaskNotifications(
    tasks: Task[]
  ): Promise<Map<string, string[]>> {
    const notificationIds = new Map<string, string[]>();

    for (const task of tasks) {
      const ids = await this.scheduleTaskNotifications(task);
      if (ids.length > 0) {
        notificationIds.set(task.id, ids);
      }
    }

    return notificationIds;
  }

  /**
   * Get notification body text
   */
  private static getNotificationBody(task: Task, reminderMinutes: number): string {
    const priority = this.getPriorityText(task.priority);
    const reminderText = `⏰ ${reminderMinutes} minutes before start time`;

    if (task.description) {
      return `${priority} • ${reminderText}\n${task.description.substring(0, 100)}`;
    }

    return `${priority} • ${reminderText}`;
  }

  /**
   * Get priority text
   */
  private static getPriorityText(priority: number): string {
    switch (priority) {
      case 4:
        return '🔴 Critical';
      case 3:
        return '🟠 High Priority';
      case 2:
        return '🟡 Medium Priority';
      case 1:
        return '🟢 Low Priority';
      default:
        return '';
    }
  }

  /**
   * Schedule daily summary notification
   */
  static async scheduleDailySummary(
    hour: number,
    minute: number
  ): Promise<string> {
    return NotificationService.scheduleDailyNotification(
      '📋 Daily Task Summary',
      'Check your tasks for today',
      hour,
      minute,
      {
        type: 'daily_summary',
      }
    );
  }
}

export default TaskNotificationService;
