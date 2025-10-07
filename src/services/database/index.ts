/**
 * Database Services Barrel Export
 * Central export point for database services
 */

export * from './connection';
export * from './migrations';
export * from './schema';
export * from './taskService';
export * from './categoryService';

// Re-export main functions
export {
  getDatabase,
  closeDatabase,
  executeTransaction,
  isDatabaseInitialized,
  getDatabaseStats,
  vacuumDatabase,
} from './connection';

export {
  runMigrations,
  resetDatabase,
  getMigrationHistory,
  getCurrentVersion,
  MIGRATIONS,
} from './migrations';

export {
  SCHEMA_SQL,
  CREATE_TASKS_TABLE,
  CREATE_CATEGORIES_TABLE,
  CREATE_NOTIFICATIONS_TABLE,
  CREATE_TASK_ATTACHMENTS_TABLE,
  CREATE_SETTINGS_TABLE,
} from './schema';

// Task Service
export {
  createTask,
  getTaskById,
  getAllTasks,
  getTasksWithCategory,
  updateTask,
  deleteTask,
  toggleTaskCompletion,
  getSubtasks,
  getTasksDueToday,
  getOverdueTasks,
} from './taskService';

// Category Service
export {
  createCategory,
  getCategoryById,
  getAllCategories,
  getCategoriesWithCount,
  updateCategory,
  deleteCategory,
  reorderCategories,
} from './categoryService';
