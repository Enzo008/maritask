/**
 * Task Store
 * Zustand store for task management
 */

import { create } from 'zustand';
import type { Task, TaskWithCategory, CreateTaskInput, UpdateTaskInput, TaskFilters } from '@/types';
import * as TaskService from '@/services/database/taskService';

interface TaskState {
  // State
  tasks: TaskWithCategory[];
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
  tasks: [],
  loading: false,
  error: null,
  selectedTaskId: null,

  // Fetch tasks with filters
  fetchTasks: async (filters?: TaskFilters) => {
    set({ loading: true, error: null });
    try {
      const tasks = await TaskService.getTasksWithCategory(filters);
      set({ tasks, loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch tasks',
        loading: false,
      });
    }
  },

  // Fetch tasks due today
  fetchTasksDueToday: async () => {
    set({ loading: true, error: null });
    try {
      const tasks = await TaskService.getTasksDueToday();
      set({ tasks, loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch tasks',
        loading: false,
      });
    }
  },

  // Fetch overdue tasks
  fetchOverdueTasks: async () => {
    set({ loading: true, error: null });
    try {
      const tasks = await TaskService.getOverdueTasks();
      set({ tasks, loading: false });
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
      
      // Refresh tasks list
      await get().fetchTasks();
      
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
      const updatedTask = await TaskService.updateTask(id, updates);
      
      // Update task in local state
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === id
            ? { ...task, ...updatedTask }
            : task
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
      
      // Remove task from local state
      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== id),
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
      
      // Update task in local state
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === id
            ? { ...task, ...updatedTask }
            : task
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
export const selectTasks = (state: TaskState) => state.tasks;
export const selectTaskLoading = (state: TaskState) => state.loading;
export const selectTaskError = (state: TaskState) => state.error;
export const selectSelectedTaskId = (state: TaskState) => state.selectedTaskId;

// Filtered selectors
export const selectCompletedTasks = (state: TaskState) =>
  state.tasks.filter((task) => task.status === 'completed');

export const selectActiveTasks = (state: TaskState) =>
  state.tasks.filter((task) => task.status === 'todo' || task.status === 'in_progress');

export const selectTasksByPriority = (priority: 1 | 2 | 3 | 4) => (state: TaskState) =>
  state.tasks.filter((task) => task.priority === priority);

export const selectTasksByCategory = (categoryId: string) => (state: TaskState) =>
  state.tasks.filter((task) => task.categoryId === categoryId);
