/**
 * Task Store
 * Zustand store for task management
 */

import { create } from 'zustand';
import type { Task, TaskWithCategory, CreateTaskInput, UpdateTaskInput, TaskFilters } from '@/types';
import * as TaskService from '@/services/database/taskService';
import { RecurrenceService } from '@/services/recurrence';
import { TaskNotificationService } from '@/services/notifications/taskNotificationService';

interface TaskState {
  // State - Separated by context to avoid flickering
  todayTasks: TaskWithCategory[]; // Tasks for today only
  allTasks: TaskWithCategory[]; // All tasks (for calendar)
  loading: boolean;
  error: string | null;
  selectedTaskId: string | null;

  // Actions
  fetchTasks: (filters?: TaskFilters) => Promise<void>;
  fetchTasksDueToday: () => Promise<void>;
  fetchOverdueTasks: () => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<Task>;
  updateTask: (id: string, updates: UpdateTaskInput) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskCompletion: (id: string) => Promise<void>;
  setSelectedTask: (id: string | null) => void;
  clearError: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  // Initial state
  todayTasks: [],
  allTasks: [],
  loading: false,
  error: null,
  selectedTaskId: null,

  // Fetch tasks with filters (for calendar - all tasks)
  fetchTasks: async (filters?: TaskFilters) => {
    const currentTasks = get().allTasks || [];
    // Only show loading if there are no tasks yet (initial load)
    set({ loading: currentTasks.length === 0, error: null });
    try {
      const tasks = await TaskService.getTasksWithCategory(filters);
      set({ allTasks: tasks, loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch tasks',
        loading: false,
      });
    }
  },

  // Fetch tasks due today (for today tab only)
  fetchTasksDueToday: async () => {
    const currentTasks = get().todayTasks || [];
    // Only show loading if there are no tasks yet (initial load)
    set({ loading: currentTasks.length === 0, error: null });
    try {
      const tasks = await TaskService.getTasksDueToday();
      set({ todayTasks: tasks, loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch tasks',
        loading: false,
      });
    }
  },

  // Fetch overdue tasks
  fetchOverdueTasks: async () => {
    const currentTasks = get().allTasks || [];
    // Only show loading if there are no tasks yet (initial load)
    set({ loading: currentTasks.length === 0, error: null });
    try {
      const tasks = await TaskService.getOverdueTasks();
      set({ allTasks: tasks, loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch tasks',
        loading: false,
      });
    }
  },

  // Create new task
  createTask: async (input: CreateTaskInput) => {
    set({ error: null });
    try {
      const newTask = await TaskService.createTask(input);
      
      // 🔔 Schedule notifications if task has time (5min and 3min reminders)
      if (newTask.startTime) {
        try {
          const notificationIds = await TaskNotificationService.scheduleTaskNotifications(newTask);
          if (notificationIds.length > 0) {
            // Update task with notification IDs
            await TaskService.updateTask(newTask.id, { notificationIds });
            console.log(`✅ ${notificationIds.length} notifications scheduled:`, notificationIds);
          }
        } catch (notifError) {
          console.error('Failed to schedule notifications:', notifError);
          // Don't fail the whole operation if notification fails
        }
      }
      
      // Refresh both task lists to keep them in sync
      await Promise.all([
        get().fetchTasksDueToday(),
        get().fetchTasks(),
      ]);
      
      return newTask;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create task';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  // Update task
  updateTask: async (id: string, updates: UpdateTaskInput) => {
    set({ error: null });
    try {
      // Get current task to check old notification
      const currentTask = await TaskService.getTaskById(id);
      
      const updatedTask = await TaskService.updateTask(id, updates);
      
      // 🔔 Reschedule notifications if time changed
      if (updates.startTime !== undefined || updates.startDate !== undefined) {
        try {
          // Cancel old notifications if exist
          if (currentTask?.notificationIds && currentTask.notificationIds.length > 0) {
            await TaskNotificationService.cancelTaskNotifications(currentTask.notificationIds);
          }
          
          // Schedule new notifications if task has time
          if (updatedTask.startTime) {
            const notificationIds = await TaskNotificationService.scheduleTaskNotifications(updatedTask);
            if (notificationIds.length > 0) {
              await TaskService.updateTask(id, { notificationIds });
              console.log(`✅ ${notificationIds.length} notifications rescheduled:`, notificationIds);
            }
          }
        } catch (notifError) {
          console.error('Failed to reschedule notifications:', notifError);
        }
      }
      
      // Update task in both states
      set((state) => ({
        todayTasks: state.todayTasks.map((task) =>
          task.id === id ? { ...task, ...updatedTask } : task
        ),
        allTasks: state.allTasks.map((task) =>
          task.id === id ? { ...task, ...updatedTask } : task
        ),
      }));
      
      return updatedTask;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update task';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  // Delete task
  deleteTask: async (id: string) => {
    set({ error: null });
    try {
      await TaskService.deleteTask(id);
      
      // Remove task from both states
      set((state) => ({
        todayTasks: state.todayTasks.filter((task) => task.id !== id),
        allTasks: state.allTasks.filter((task) => task.id !== id),
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete task';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  // Toggle task completion
  toggleTaskCompletion: async (id: string) => {
    set({ error: null });
    try {
      const updatedTask = await TaskService.toggleTaskCompletion(id);
      
      // If completing a recurring instance, generate more instances if needed
      if (updatedTask.status === 'completed' && updatedTask.parentTaskId) {
        try {
          await RecurrenceService.onInstanceCompleted(id);
        } catch (error) {
          console.error('Failed to handle recurring instance completion:', error);
          // Don't fail the whole operation
        }
      }
      
      // Update task in both states
      set((state) => ({
        todayTasks: state.todayTasks.map((task) =>
          task.id === id ? { ...task, ...updatedTask } : task
        ),
        allTasks: state.allTasks.map((task) =>
          task.id === id ? { ...task, ...updatedTask } : task
        ),
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to toggle task';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  // Set selected task
  setSelectedTask: (id: string | null) => {
    set({ selectedTaskId: id });
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },
}));

// Selectors for better performance
export const selectTodayTasks = (state: TaskState) => state.todayTasks;
export const selectAllTasks = (state: TaskState) => state.allTasks;
export const selectTaskLoading = (state: TaskState) => state.loading;
export const selectTaskError = (state: TaskState) => state.error;
export const selectSelectedTaskId = (state: TaskState) => state.selectedTaskId;

// Filtered selectors (work on allTasks)
export const selectCompletedTasks = (state: TaskState) =>
  state.allTasks.filter((task) => task.status === 'completed');

export const selectActiveTasks = (state: TaskState) =>
  state.allTasks.filter((task) => task.status === 'todo' || task.status === 'in_progress');

export const selectTasksByPriority = (priority: 1 | 2 | 3 | 4) => (state: TaskState) =>
  state.allTasks.filter((task) => task.priority === priority);

export const selectTasksByCategory = (categoryId: string) => (state: TaskState) =>
  state.allTasks.filter((task) => task.categoryId === categoryId);
