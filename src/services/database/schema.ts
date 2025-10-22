/**
 * Database Schema Definitions
 * SQL schema for SQLite database
 */

// Tasks Table
export const CREATE_TASKS_TABLE = `
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL CHECK(length(title) > 0 AND length(title) <= 255),
    description TEXT,
    start_date TEXT NOT NULL,
    start_time TEXT,
    due_date TEXT,
    due_time TEXT,
    priority INTEGER NOT NULL DEFAULT 2 CHECK(priority IN (1, 2, 3, 4)),
    status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo', 'in_progress', 'completed', 'archived')),
    category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
    parent_task_id TEXT REFERENCES tasks(id) ON DELETE CASCADE,
    is_recurring INTEGER DEFAULT 0 CHECK(is_recurring IN (0, 1)),
    recurrence_pattern TEXT,
    notification_id TEXT,
    notification_ids TEXT DEFAULT '[]',
    completed_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
    sort_order INTEGER DEFAULT 0
  );
`;

// Tasks Indexes
export const CREATE_TASKS_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_tasks_start_date ON tasks(start_date);',
  'CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);',
  'CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);',
  'CREATE INDEX IF NOT EXISTS idx_tasks_category_id ON tasks(category_id);',
  'CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);',
  'CREATE INDEX IF NOT EXISTS idx_tasks_parent_task_id ON tasks(parent_task_id);',
  'CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);',
  'CREATE INDEX IF NOT EXISTS idx_tasks_is_recurring ON tasks(is_recurring);',
];

// Categories Table
export const CREATE_CATEGORIES_TABLE = `
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE CHECK(length(name) > 0 AND length(name) <= 50),
    color TEXT NOT NULL DEFAULT '#2196F3',
    icon TEXT DEFAULT 'folder',
    is_default INTEGER DEFAULT 0 CHECK(is_default IN (0, 1)),
    sort_order INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
  );
`;

// Categories Indexes
export const CREATE_CATEGORIES_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_categories_is_default ON categories(is_default);',
  'CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON categories(sort_order);',
];

// Default Categories Data
export const INSERT_DEFAULT_CATEGORIES = `
  INSERT OR IGNORE INTO categories (id, name, color, icon, is_default, sort_order) VALUES
    ('work', 'Work', '#FF5722', 'briefcase', 1, 1),
    ('personal', 'Personal', '#4CAF50', 'account', 1, 2),
    ('shopping', 'Shopping', '#FF9800', 'cart', 1, 3),
    ('health', 'Health', '#E91E63', 'heart-pulse', 1, 4),
    ('finance', 'Finance', '#9C27B0', 'cash', 1, 5);
`;

// Task Attachments Table
export const CREATE_TASK_ATTACHMENTS_TABLE = `
  CREATE TABLE IF NOT EXISTS task_attachments (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
  );
`;

// Task Attachments Indexes
export const CREATE_TASK_ATTACHMENTS_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_attachments_task_id ON task_attachments(task_id);',
];

// Notifications Table
export const CREATE_NOTIFICATIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    notification_id TEXT NOT NULL,
    scheduled_at TEXT NOT NULL,
    notification_type TEXT NOT NULL CHECK(notification_type IN ('due_date', 'reminder', 'recurring')),
    is_sent INTEGER DEFAULT 0 CHECK(is_sent IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
  );
`;

// Notifications Indexes
export const CREATE_NOTIFICATIONS_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_notifications_task_id ON notifications(task_id);',
  'CREATE INDEX IF NOT EXISTS idx_notifications_scheduled_at ON notifications(scheduled_at);',
  'CREATE INDEX IF NOT EXISTS idx_notifications_is_sent ON notifications(is_sent);',
];

// Settings Table
export const CREATE_SETTINGS_TABLE = `
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
  );
`;

// Default Settings Data
export const INSERT_DEFAULT_SETTINGS = `
  INSERT OR IGNORE INTO settings (key, value) VALUES
    ('theme_mode', 'system'),
    ('default_reminder_time', '15'),
    ('notification_sound', 'default'),
    ('first_day_of_week', '0'),
    ('time_format', '24'),
    ('date_format', 'dd/mm/yyyy'),
    ('notifications_enabled', 'true'),
    ('quiet_hours_enabled', 'false'),
    ('quiet_hours_start', '22:00'),
    ('quiet_hours_end', '08:00');
`;

// Migration History Table
export const CREATE_MIGRATION_HISTORY_TABLE = `
  CREATE TABLE IF NOT EXISTS migration_history (
    version INTEGER PRIMARY KEY,
    description TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
  );
`;

// Triggers for updated_at timestamp
export const CREATE_TASKS_UPDATED_TRIGGER = `
  CREATE TRIGGER IF NOT EXISTS tasks_updated_at
  AFTER UPDATE ON tasks
  FOR EACH ROW
  BEGIN
    UPDATE tasks SET updated_at = datetime('now', 'utc') WHERE id = NEW.id;
  END;
`;

export const CREATE_CATEGORIES_UPDATED_TRIGGER = `
  CREATE TRIGGER IF NOT EXISTS categories_updated_at
  AFTER UPDATE ON categories
  FOR EACH ROW
  BEGIN
    UPDATE categories SET updated_at = datetime('now', 'utc') WHERE id = NEW.id;
  END;
`;

export const CREATE_SETTINGS_UPDATED_TRIGGER = `
  CREATE TRIGGER IF NOT EXISTS settings_updated_at
  AFTER UPDATE ON settings
  FOR EACH ROW
  BEGIN
    UPDATE settings SET updated_at = datetime('now', 'utc') WHERE key = NEW.key;
  END;
`;

// All schema SQL statements in order
export const SCHEMA_SQL = [
  // Enable foreign keys
  'PRAGMA foreign_keys = ON;',
  
  // Create tables
  CREATE_MIGRATION_HISTORY_TABLE,
  CREATE_CATEGORIES_TABLE,
  CREATE_TASKS_TABLE,
  CREATE_TASK_ATTACHMENTS_TABLE,
  CREATE_NOTIFICATIONS_TABLE,
  CREATE_SETTINGS_TABLE,
  
  // Create indexes
  ...CREATE_CATEGORIES_INDEXES,
  ...CREATE_TASKS_INDEXES,
  ...CREATE_TASK_ATTACHMENTS_INDEXES,
  ...CREATE_NOTIFICATIONS_INDEXES,
  
  // Create triggers
  CREATE_TASKS_UPDATED_TRIGGER,
  CREATE_CATEGORIES_UPDATED_TRIGGER,
  CREATE_SETTINGS_UPDATED_TRIGGER,
  
  // Insert default data
  INSERT_DEFAULT_CATEGORIES,
  INSERT_DEFAULT_SETTINGS,
];
