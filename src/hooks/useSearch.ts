/**
 * useSearch Hook
 * Search functionality for tasks
 */

import { useState, useMemo } from 'react';
import type { Task, TaskWithCategory } from '@/types';

export interface UseSearchResult {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredTasks: Task[] | TaskWithCategory[];
  clearSearch: () => void;
}

export const useSearch = (
  tasks: Task[] | TaskWithCategory[]
): UseSearchResult => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTasks = useMemo(() => {
    if (!searchQuery.trim()) {
      return tasks;
    }

    const query = searchQuery.toLowerCase().trim();

    return tasks.filter((task) => {
      // Search in title
      if (task.title.toLowerCase().includes(query)) {
        return true;
      }

      // Search in description
      if (task.description?.toLowerCase().includes(query)) {
        return true;
      }

      // Search in category name if available
      if ('categoryName' in task && task.categoryName && typeof task.categoryName === 'string') {
        if (task.categoryName.toLowerCase().includes(query)) {
          return true;
        }
      }

      return false;
    });
  }, [tasks, searchQuery]);

  const clearSearch = () => {
    setSearchQuery('');
  };

  return {
    searchQuery,
    setSearchQuery,
    filteredTasks,
    clearSearch,
  };
};

export default useSearch;
