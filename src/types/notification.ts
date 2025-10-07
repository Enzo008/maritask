/**
 * Notification Types
 * Type definitions for local notifications
 */

// Notification Types
export type NotificationType = 'due_date' | 'reminder' | 'recurring';

// Main Notification Interface
export interface Notification {
  id: string;
  taskId: string;
  notificationId: string; // Expo notification identifier
  scheduledAt: string; // ISO 8601 datetime string
  notificationType: NotificationType;
  isSent: boolean;
  createdAt: string; // ISO 8601 datetime string
}

// Create Notification Input
export type CreateNotificationInput = Omit<
  Notification,
  'id' | 'createdAt' | 'isSent'
> & {
  id?: string;
};

// Schedule Notification Input (for scheduling API)
export interface ScheduleNotificationInput {
  taskId: string;
  title: string;
  body: string;
  scheduledAt: Date;
  notificationType: NotificationType;
  data?: Record<string, any>;
}

// Notification Settings
export interface NotificationSettings {
  enabled: boolean;
  defaultReminderTime: number; // Minutes before due time
  quietHoursEnabled: boolean;
  quietHoursStart: string; // HH:MM format
  quietHoursEnd: string; // HH:MM format
  sound: string; // Sound identifier
  vibrate: boolean;
}

// Reminder Time Options (in minutes)
export const REMINDER_TIME_OPTIONS = [
  { label: 'At time of event', value: 0 },
  { label: '5 minutes before', value: 5 },
  { label: '15 minutes before', value: 15 },
  { label: '30 minutes before', value: 30 },
  { label: '1 hour before', value: 60 },
  { label: '2 hours before', value: 120 },
  { label: '1 day before', value: 1440 },
  { label: '2 days before', value: 2880 },
  { label: '1 week before', value: 10080 },
] as const;

// Default notification settings
export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  defaultReminderTime: 15,
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '08:00',
  sound: 'default',
  vibrate: true,
};

// Notification Permission Status
export type NotificationPermissionStatus = 
  | 'granted' 
  | 'denied' 
  | 'undetermined';
