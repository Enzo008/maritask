/**
 * Database Types
 * Type definitions for SQLite database operations
 */

import type { SQLiteDatabase } from 'expo-sqlite';

// Database Row Types (snake_case from SQLite)
export interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  start_date: string;
  due_date: string | null;
  due_time: string | null;
  priority: number;
  status: string;
  category_id: string | null;
  parent_task_id: string | null;
  is_recurring: number; // SQLite boolean (0 or 1)
  recurrence_pattern: string | null; // JSON string
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  sort_order: number;
}

export interface CategoryRow {
  id: string;
  name: string;
  color: string;
  icon: string;
  is_default: number; // SQLite boolean (0 or 1)
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface NotificationRow {
  id: string;
  task_id: string;
  notification_id: string;
  scheduled_at: string;
  notification_type: string;
  is_sent: number; // SQLite boolean (0 or 1)
  created_at: string;
}

export interface TaskAttachmentRow {
  id: string;
  task_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  created_at: string;
}

export interface SettingRow {
  key: string;
  value: string;
  updated_at: string;
}

// Migration Types
export interface Migration {
  version: number;
  description: string;
  sql: string[];
}

export interface MigrationHistory {
  version: number;
  description: string;
  applied_at: string;
}

// Database Connection Type
export type DatabaseConnection = SQLiteDatabase;

// Query Result Types
export interface QueryResult<T = any> {
  rows: T[];
  rowsAffected: number;
  lastInsertRowId?: number;
}

// Transaction Callback
export type TransactionCallback = (
  tx: DatabaseConnection
) => Promise<void> | void;

// Database Error Types
export class DatabaseError extends Error {
  constructor(
    message: string,
    public code?: string,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'DatabaseError';
  }
}

// Database Service Interface (for dependency injection)
export interface IDatabaseService<T> {
  create(item: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  getById(id: string): Promise<T | null>;
  getAll(filters?: any): Promise<T[]>;
  update(id: string, updates: Partial<T>): Promise<T>;
  delete(id: string): Promise<void>;
}

// Database Initialization Options
export interface DatabaseOptions {
  name: string;
  version: number;
  enableForeignKeys?: boolean;
  enableWAL?: boolean; // Write-Ahead Logging
}

// Default database options
export const DEFAULT_DATABASE_OPTIONS: DatabaseOptions = {
  name: 'taskmanager.db',
  version: 1,
  enableForeignKeys: true,
  enableWAL: true,
};

// SQL Query Builder Helpers
export interface WhereClause {
  field: string;
  operator: '=' | '!=' | '>' | '<' | '>=' | '<=' | 'LIKE' | 'IN' | 'IS NULL' | 'IS NOT NULL';
  value?: any;
}

export interface OrderByClause {
  field: string;
  direction: 'ASC' | 'DESC';
}

export interface QueryOptions {
  where?: WhereClause[];
  orderBy?: OrderByClause[];
  limit?: number;
  offset?: number;
}
