/**
 * Task Notification Service
 * Handles task-specific notifications
 */

import { subMinutes, isBefore } from 'date-fns';
import { NotificationService } from './notificationService';
import type { Task } from '@/types';

export interface TaskNotificationConfig {
  enabled: boolean;
  reminderMinutes: number; // Minutes before due date
  soundEnabled: boolean;
}

const DEFAULT_CONFIG: TaskNotificationConfig = {
  enabled: true,
  reminderMinutes: 5, // 5 minutes before scheduled time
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
   * Schedule notification for a task
   */
  static async scheduleTaskNotification(task: Task): Promise<string | null> {
    try {
      if (!this.config.enabled) {
        return null;
      }

      // Need both date and time to schedule
      if (!task.startDate || !task.startTime) {
        return null;
      }

      // Combine startDate and startTime into a Date object
      const [hours, minutes] = task.startTime.split(':').map(Number);
      const scheduledDate = new Date(task.startDate);
      scheduledDate.setHours(hours, minutes, 0, 0);
      
      // Calculate notification time (X minutes before scheduled time)
      const notificationDate = subMinutes(scheduledDate, this.config.reminderMinutes);

      // Don't schedule if notification time is in the past
      if (isBefore(notificationDate, new Date())) {
        console.log('Notification time is in the past, skipping');
        return null;
      }

      // Schedule notification
      const notificationId = await NotificationService.scheduleNotificationForDate(
        task.title,
        this.getNotificationBody(task),
        notificationDate,
        {
          taskId: task.id,
          type: 'task_reminder',
        }
      );

      return notificationId;
    } catch (error) {
      console.error('Error scheduling task notification:', error);
      return null;
    }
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
   * Cancel notification for a task
   */
  static async cancelTaskNotification(notificationId: string): Promise<void> {
    try {
      await NotificationService.cancelNotification(notificationId);
    } catch (error) {
      console.error('Error canceling task notification:', error);
    }
  }

  /**
   * Reschedule notification for a task
   */
  static async rescheduleTaskNotification(
    task: Task,
    oldNotificationId?: string
  ): Promise<string | null> {
    try {
      // Cancel old notification if exists
      if (oldNotificationId) {
        await this.cancelTaskNotification(oldNotificationId);
      }

      // Schedule new notification
      return await this.scheduleTaskNotification(task);
    } catch (error) {
      console.error('Error rescheduling task notification:', error);
      return null;
    }
  }

  /**
   * Schedule notifications for multiple tasks
   */
  static async scheduleMultipleTaskNotifications(
    tasks: Task[]
  ): Promise<Map<string, string>> {
    const notificationIds = new Map<string, string>();

    for (const task of tasks) {
      const notificationId = await this.scheduleTaskNotification(task);
      if (notificationId) {
        notificationIds.set(task.id, notificationId);
      }
    }

    return notificationIds;
  }

  /**
   * Get notification body text
   */
  private static getNotificationBody(task: Task): string {
    const priority = this.getPriorityText(task.priority);
    const reminderText = `Reminder: ${this.config.reminderMinutes} minutes before due`;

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
