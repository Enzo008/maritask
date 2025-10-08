/**
 * useFilters Hook
 * Filter functionality for tasks
 */

import { useState, useMemo } from 'react';
import type { Task, TaskWithCategory, TaskPriority, TaskStatus } from '@/types';

export interface FilterOptions {
  categories: string[];
  priorities: TaskPriority[];
  statuses: TaskStatus[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface UseFiltersResult {
  filters: FilterOptions;
  setFilters: (filters: FilterOptions) => void;
  filteredTasks: Task[] | TaskWithCategory[];
  clearFilters: () => void;
  hasActiveFilters: boolean;
  toggleCategory: (categoryId: string) => void;
  togglePriority: (priority: TaskPriority) => void;
  toggleStatus: (status: TaskStatus) => void;
}

const initialFilters: FilterOptions = {
  categories: [],
  priorities: [],
  statuses: [],
};

export const useFilters = (
  tasks: Task[] | TaskWithCategory[]
): UseFiltersResult => {
  const [filters, setFilters] = useState<FilterOptions>(initialFilters);

  const filteredTasks = useMemo(() => {
    let result = tasks;

    // Filter by categories
    if (filters.categories.length > 0) {
      result = result.filter((task) => {
        if ('categoryId' in task && task.categoryId) {
          return filters.categories.includes(task.categoryId);
        }
        return false;
      });
    }

    // Filter by priorities
    if (filters.priorities.length > 0) {
      result = result.filter((task) =>
        filters.priorities.includes(task.priority)
      );
    }

    // Filter by statuses
    if (filters.statuses.length > 0) {
      result = result.filter((task) =>
        filters.statuses.includes(task.status)
      );
    }

    // Filter by date range
    if (filters.dateRange) {
      result = result.filter((task) => {
        if (!task.startDate) return false;
        const startDate = new Date(task.startDate);
        return (
          startDate >= filters.dateRange!.start &&
          startDate <= filters.dateRange!.end
        );
      });
    }

    return result;
  }, [tasks, filters]);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.categories.length > 0 ||
      filters.priorities.length > 0 ||
      filters.statuses.length > 0 ||
      filters.dateRange !== undefined
    );
  }, [filters]);

  const clearFilters = () => {
    setFilters(initialFilters);
  };

  const toggleCategory = (categoryId: string) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter((id) => id !== categoryId)
        : [...prev.categories, categoryId],
    }));
  };

  const togglePriority = (priority: TaskPriority) => {
    setFilters((prev) => ({
      ...prev,
      priorities: prev.priorities.includes(priority)
        ? prev.priorities.filter((p) => p !== priority)
        : [...prev.priorities, priority],
    }));
  };

  const toggleStatus = (status: TaskStatus) => {
    setFilters((prev) => ({
      ...prev,
      statuses: prev.statuses.includes(status)
        ? prev.statuses.filter((s) => s !== status)
        : [...prev.statuses, status],
    }));
  };

  return {
    filters,
    setFilters,
    filteredTasks,
    clearFilters,
    hasActiveFilters,
    toggleCategory,
    togglePriority,
    toggleStatus,
  };
};

export default useFilters;
