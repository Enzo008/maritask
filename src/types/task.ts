/**
 * Task Types
 * Type definitions for task management
 */

// Task Priority Levels
export type TaskPriority = 1 | 2 | 3 | 4; // 1=Low, 2=Medium, 3=High, 4=Critical

// Task Status
export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'archived';

// Recurrence Pattern Types
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

export interface RecurrencePattern {
  frequency: RecurrenceFrequency;
  interval: number; // e.g., every 2 weeks
  daysOfWeek?: number[]; // 0=Sunday, 1=Monday, etc.
  dayOfMonth?: number; // 1-31
  endDate?: string; // ISO 8601 date string
  count?: number; // Number of occurrences
}

// Main Task Interface
export interface Task {
  id: string;
  title: string;
  description: string | null;
  startDate: string; // ISO 8601 date string (YYYY-MM-DD) - Planned date to DO the task
  startTime: string | null; // HH:MM format (24h) - Planned time to start (e.g., "15:00")
  priority: TaskPriority;
  status: TaskStatus;
  categoryId: string | null;
  parentTaskId: string | null; // For subtasks
  isRecurring: boolean;
  recurrencePattern: RecurrencePattern | null;
  notificationId: string | null; // Deprecated: Use notificationIds array instead
  notificationIds: string[]; // Array of Expo notification identifiers (5min, 3min reminders)
  completedAt: string | null; // ISO 8601 datetime string (YYYY-MM-DDTHH:mm:ss.sssZ) - When marked as completed
  createdAt: string; // ISO 8601 datetime string - When task was created
  updatedAt: string; // ISO 8601 datetime string - Last modification
  sortOrder: number;
}

// Task with Category Info (for display)
export interface TaskWithCategory extends Task {
  categoryName: string | null;
  categoryColor: string | null;
}

// Task with Subtasks
export interface TaskWithSubtasks extends Task {
  subtasks: Task[];
}

// Create Task Input (omit auto-generated fields)
export type CreateTaskInput = Omit<
  Task,
  'id' | 'createdAt' | 'updatedAt' | 'completedAt' | 'sortOrder'
> & {
  id?: string; // Optional for client-side generation
};

// Update Task Input (all fields optional except id)
export type UpdateTaskInput = Partial<
  Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
>;

// Task Filters for queries
export interface TaskFilters {
  status?: TaskStatus | TaskStatus[];
  priority?: TaskPriority | TaskPriority[];
  categoryId?: string | string[];
  dueDate?: string; // ISO 8601 date string
  dueDateRange?: {
    start: string;
    end: string;
  };
  search?: string; // Search in title and description
  isRecurring?: boolean;
  parentTaskId?: string | null; // null for root tasks, string for subtasks
}

// Task Sort Options
export type TaskSortField = 'dueDate' | 'priority' | 'createdAt' | 'title' | 'sortOrder';
export type TaskSortOrder = 'asc' | 'desc';

export interface TaskSortOptions {
  field: TaskSortField;
  order: TaskSortOrder;
}

// Task Statistics
export interface TaskStats {
  total: number;
  completed: number;
  inProgress: number;
  todo: number;
  overdue: number;
  dueToday: number;
  dueThisWeek: number;
}

// Task Group (for grouping by date, category, etc.)
export interface TaskGroup {
  key: string;
  label: string;
  tasks: Task[];
  count: number;
}

// Priority Labels
export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  1: 'Low',
  2: 'Medium',
  3: 'High',
  4: 'Critical',
} as const;

// Status Labels
export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  completed: 'Completed',
  archived: 'Archived',
} as const;

// Default values
export const DEFAULT_TASK_PRIORITY: TaskPriority = 2;
export const DEFAULT_TASK_STATUS: TaskStatus = 'todo';
