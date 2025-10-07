/**
 * Types Barrel Export
 * Central export point for all type definitions
 */

// Task Types
export * from './task';
export type {
  Task,
  TaskWithCategory,
  TaskWithSubtasks,
  CreateTaskInput,
  UpdateTaskInput,
  TaskFilters,
  TaskSortOptions,
  TaskStats,
  TaskGroup,
  TaskPriority,
  TaskStatus,
  RecurrencePattern,
  RecurrenceFrequency,
} from './task';

// Category Types
export * from './category';
export type {
  Category,
  CategoryWithCount,
  CreateCategoryInput,
  UpdateCategoryInput,
  CategoryFilters,
  CategoryIcon,
  CategoryColor,
} from './category';

// Notification Types
export * from './notification';
export type {
  Notification,
  CreateNotificationInput,
  ScheduleNotificationInput,
  NotificationSettings,
  NotificationType,
  NotificationPermissionStatus,
} from './notification';

// Database Types
export * from './database';
export type {
  TaskRow,
  CategoryRow,
  NotificationRow,
  TaskAttachmentRow,
  SettingRow,
  Migration,
  MigrationHistory,
  DatabaseConnection,
  QueryResult,
  TransactionCallback,
  IDatabaseService,
  DatabaseOptions,
  WhereClause,
  OrderByClause,
  QueryOptions,
} from './database';

// Navigation Types
export * from './navigation';
export type {
  RootStackParamList,
  TabParamList,
  ScreenProps,
  TabBarIconProps,
  NavigationState,
  DeepLinkConfig,
} from './navigation';
