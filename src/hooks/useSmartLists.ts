/**
 * useSmartLists Hook
 * Smart lists functionality for tasks
 */

import { useMemo } from 'react';
import { isToday, isTomorrow, isPast, isFuture, addDays } from 'date-fns';
import type { Task, TaskWithCategory } from '@/types';

export interface SmartLists {
  today: Task[] | TaskWithCategory[];
  tomorrow: Task[] | TaskWithCategory[];
  upcoming: Task[] | TaskWithCategory[];
  overdue: Task[] | TaskWithCategory[];
  highPriority: Task[] | TaskWithCategory[];
  noDueDate: Task[] | TaskWithCategory[];
  completed: Task[] | TaskWithCategory[];
}

export interface SmartListCounts {
  today: number;
  tomorrow: number;
  upcoming: number;
  overdue: number;
  highPriority: number;
  noDueDate: number;
  completed: number;
}

export interface UseSmartListsResult {
  smartLists: SmartLists;
  counts: SmartListCounts;
}

export const useSmartLists = (
  tasks: Task[] | TaskWithCategory[]
): UseSmartListsResult => {
  const smartLists = useMemo(() => {
    const now = new Date();
    const next7Days = addDays(now, 7);

    const today = tasks.filter((task) => {
      if (!task.dueDate || task.status === 'completed') return false;
      return isToday(new Date(task.dueDate));
    });

    const tomorrow = tasks.filter((task) => {
      if (!task.dueDate || task.status === 'completed') return false;
      return isTomorrow(new Date(task.dueDate));
    });

    const upcoming = tasks.filter((task) => {
      if (!task.dueDate || task.status === 'completed') return false;
      const dueDate = new Date(task.dueDate);
      return isFuture(dueDate) && dueDate <= next7Days && !isToday(dueDate) && !isTomorrow(dueDate);
    });

    const overdue = tasks.filter((task) => {
      if (!task.dueDate || task.status === 'completed') return false;
      return isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate));
    });

    const highPriority = tasks.filter((task) => {
      return task.priority >= 3 && task.status !== 'completed';
    });

    const noDueDate = tasks.filter((task) => {
      return !task.dueDate && task.status !== 'completed';
    });

    const completed = tasks.filter((task) => {
      return task.status === 'completed';
    });

    return {
      today,
      tomorrow,
      upcoming,
      overdue,
      highPriority,
      noDueDate,
      completed,
    };
  }, [tasks]);

  const counts = useMemo(() => ({
    today: smartLists.today.length,
    tomorrow: smartLists.tomorrow.length,
    upcoming: smartLists.upcoming.length,
    overdue: smartLists.overdue.length,
    highPriority: smartLists.highPriority.length,
    noDueDate: smartLists.noDueDate.length,
    completed: smartLists.completed.length,
  }), [smartLists]);

  return {
    smartLists,
    counts,
  };
};

export default useSmartLists;
