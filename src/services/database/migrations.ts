/**
 * Database Migrations
 * Version-controlled schema changes
 */

import type { Migration, DatabaseConnection } from '@/types';
import { SCHEMA_SQL } from './schema';

// Migration Version 1: Initial Schema
const MIGRATION_V1: Migration = {
  version: 1,
  description: 'Initial database schema',
  sql: SCHEMA_SQL,
};

// Migration Version 2: Add start_date column
const MIGRATION_V2: Migration = {
  version: 2,
  description: 'Add start_date column to tasks table',
  sql: [
    // Add start_date column with default value of due_date (or today if null)
    `ALTER TABLE tasks ADD COLUMN start_date TEXT;`,
    // Set start_date to due_date for existing tasks, or today if due_date is null
    `UPDATE tasks SET start_date = COALESCE(due_date, date('now'));`,
    // Make start_date NOT NULL after setting values
    // Note: SQLite doesn't support ALTER COLUMN, so we accept it as nullable
    // Create index for performance
    `CREATE INDEX IF NOT EXISTS idx_tasks_start_date ON tasks(start_date);`,
  ],
};

// Migration Version 3: Add start_time and notification_id, remove due_date/due_time
const MIGRATION_V3: Migration = {
  version: 3,
  description: 'Refactor to startDate+startTime model, add notification_id',
  sql: [
    // Add new columns
    `ALTER TABLE tasks ADD COLUMN start_time TEXT;`,
    `ALTER TABLE tasks ADD COLUMN notification_id TEXT;`,
    // Copy due_time to start_time for existing tasks
    `UPDATE tasks SET start_time = due_time WHERE due_time IS NOT NULL;`,
    // Note: We keep due_date and due_time columns for backward compatibility
    // They can be removed in a future migration after data verification
  ],
};

// Migration Version 4: Add notification_ids array support
const MIGRATION_V4: Migration = {
  version: 4,
  description: 'Add notification_ids column for multiple reminders (5min, 3min)',
  sql: [
    // Add notification_ids as JSON array string
    `ALTER TABLE tasks ADD COLUMN notification_ids TEXT DEFAULT '[]';`,
    // Migrate existing notification_id to notification_ids array
    `UPDATE tasks SET notification_ids = 
      CASE 
        WHEN notification_id IS NOT NULL THEN '["' || notification_id || '"]'
        ELSE '[]'
      END;`,
  ],
};

// All migrations in order
export const MIGRATIONS: Migration[] = [
  MIGRATION_V1,
  MIGRATION_V2,
  MIGRATION_V3,
  MIGRATION_V4,
];

/**
 * Get current database version
 */
export async function getCurrentVersion(db: DatabaseConnection): Promise<number> {
  try {
    const result = await db.getFirstAsync<{ version: number }>(
      'SELECT MAX(version) as version FROM migration_history'
    );
    return result?.version ?? 0;
  } catch (error) {
    // Migration history table doesn't exist yet
    return 0;
  }
}

/**
 * Set database version
 */
async function setVersion(
  db: DatabaseConnection,
  version: number,
  description: string
): Promise<void> {
  await db.runAsync(
    'INSERT INTO migration_history (version, description) VALUES (?, ?)',
    [version, description]
  );
}

/**
 * Run all pending migrations
 */
export async function runMigrations(db: DatabaseConnection): Promise<void> {
  const currentVersion = await getCurrentVersion(db);
  
  console.log(`Current database version: ${currentVersion}`);
  
  // Get pending migrations
  const pendingMigrations = MIGRATIONS.filter(
    (migration) => migration.version > currentVersion
  );
  
  if (pendingMigrations.length === 0) {
    console.log('Database is up to date');
    return;
  }
  
  console.log(`Running ${pendingMigrations.length} pending migration(s)...`);
  
  // Run each migration in a transaction
  for (const migration of pendingMigrations) {
    console.log(`Applying migration ${migration.version}: ${migration.description}`);
    
    try {
      // Execute all SQL statements in the migration
      for (const sql of migration.sql) {
        await db.execAsync(sql);
      }
      
      // Record migration in history
      await setVersion(db, migration.version, migration.description);
      
      console.log(`Migration ${migration.version} completed successfully`);
    } catch (error) {
      console.error(`Migration ${migration.version} failed:`, error);
      throw new Error(
        `Failed to apply migration ${migration.version}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
  
  console.log('All migrations completed successfully');
}

/**
 * Reset database (drop all tables and re-run migrations)
 * WARNING: This will delete all data!
 */
export async function resetDatabase(db: DatabaseConnection): Promise<void> {
  console.warn('Resetting database - all data will be lost!');
  
  // Drop all tables
  await db.execAsync(`
    DROP TABLE IF EXISTS migration_history;
    DROP TABLE IF EXISTS notifications;
    DROP TABLE IF EXISTS task_attachments;
    DROP TABLE IF EXISTS tasks;
    DROP TABLE IF EXISTS categories;
    DROP TABLE IF EXISTS settings;
  `);
  
  // Re-run all migrations
  await runMigrations(db);
  
  console.log('Database reset completed');
}

/**
 * Get migration history
 */
export async function getMigrationHistory(
  db: DatabaseConnection
): Promise<Array<{ version: number; description: string; applied_at: string }>> {
  try {
    const result = await db.getAllAsync<{
      version: number;
      description: string;
      applied_at: string;
    }>('SELECT * FROM migration_history ORDER BY version ASC');
    
    return result;
  } catch (error) {
    return [];
  }
}
