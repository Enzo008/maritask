/**
 * Database Migrations
 * Version-controlled schema changes
 */

import type { DatabaseConnection, Migration } from '@/types';
import { SCHEMA_SQL } from './schema';

// Migration Version 1: Initial Schema
const MIGRATION_V1: Migration = {
  version: 1,
  description: 'Initial database schema with all tables and columns',
  sql: SCHEMA_SQL,
};

// All migrations in order
export const MIGRATIONS: Migration[] = [
  MIGRATION_V1,
];

/**
 * Check if a column exists in a table
 */
async function columnExists(
  db: DatabaseConnection,
  tableName: string,
  columnName: string
): Promise<boolean> {
  try {
    const result = await db.getAllAsync<{ name: string }>(
      `PRAGMA table_info(${tableName})`
    );
    return result.some((col) => col.name === columnName);
  } catch (error) {
    return false;
  }
}

/**
 * Fix missing columns in existing database
 */
async function fixMissingColumns(db: DatabaseConnection): Promise<void> {
  const columnsToCheck = [
    { table: 'tasks', column: 'start_time', sql: 'ALTER TABLE tasks ADD COLUMN start_time TEXT' },
    { table: 'tasks', column: 'notification_id', sql: 'ALTER TABLE tasks ADD COLUMN notification_id TEXT' },
    { table: 'tasks', column: 'notification_ids', sql: "ALTER TABLE tasks ADD COLUMN notification_ids TEXT DEFAULT '[]'" },
  ];

  for (const { table, column, sql } of columnsToCheck) {
    const exists = await columnExists(db, table, column);
    if (!exists) {
      console.log(`Adding missing column: ${table}.${column}`);
      try {
        await db.runAsync(sql);
      } catch (error) {
        console.error(`Failed to add column ${table}.${column}:`, error);
      }
    }
  }
}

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

  // Fix any missing columns from schema updates (for existing databases)
  if (currentVersion > 0) {
    await fixMissingColumns(db);
  }

  // Get pending migrations
  const pendingMigrations = MIGRATIONS.filter(
    (migration) => migration.version > currentVersion
  );

  if (pendingMigrations.length === 0) {
    console.log('Database is up to date');
    return;
  }

  console.log(`Running ${pendingMigrations.length} pending migration(s)...`);

  // Run each migration
  for (const migration of pendingMigrations) {
    console.log(`Applying migration ${migration.version}: ${migration.description}`);

    try {
      // Execute all SQL statements in the migration
      const sqlStatements = Array.isArray(migration.sql) ? migration.sql : [migration.sql];

      for (const sql of sqlStatements) {
        const trimmedSql = sql.trim();
        if (trimmedSql.length > 0) {
          // Execute each statement directly without splitting
          // Remove trailing semicolon if present
          const cleanSql = trimmedSql.endsWith(';') ? trimmedSql.slice(0, -1) : trimmedSql;
          await db.runAsync(cleanSql);
        }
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

  // Drop all tables one by one
  await db.runAsync('DROP TABLE IF EXISTS migration_history');
  await db.runAsync('DROP TABLE IF EXISTS notifications');
  await db.runAsync('DROP TABLE IF EXISTS task_attachments');
  await db.runAsync('DROP TABLE IF EXISTS tasks');
  await db.runAsync('DROP TABLE IF EXISTS categories');
  await db.runAsync('DROP TABLE IF EXISTS settings');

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
