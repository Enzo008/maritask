/**
 * Database Connection
 * Singleton pattern for SQLite database connection
 */

import * as SQLite from 'expo-sqlite';
import type { DatabaseConnection } from '@/types';
import { runMigrations } from './migrations';

let databaseInstance: DatabaseConnection | null = null;

/**
 * Get database instance (singleton)
 */
export async function getDatabase(): Promise<DatabaseConnection> {
  if (databaseInstance) {
    return databaseInstance;
  }

  try {
    console.log('Opening database connection...');
    
    // Open database
    databaseInstance = await SQLite.openDatabaseAsync('taskmanager.db');
    
    // Enable foreign keys
    await databaseInstance.execAsync('PRAGMA foreign_keys = ON;');
    
    // Enable Write-Ahead Logging for better performance
    await databaseInstance.execAsync('PRAGMA journal_mode = WAL;');
    
    // Run migrations
    await runMigrations(databaseInstance);
    
    console.log('Database initialized successfully');
    
    return databaseInstance;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw new Error(
      `Database initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Close database connection
 */
export async function closeDatabase(): Promise<void> {
  if (databaseInstance) {
    try {
      await databaseInstance.closeAsync();
      databaseInstance = null;
      console.log('Database connection closed');
    } catch (error) {
      console.error('Failed to close database:', error);
    }
  }
}

/**
 * Execute a transaction
 */
export async function executeTransaction(
  callback: (db: DatabaseConnection) => Promise<void>
): Promise<void> {
  const db = await getDatabase();
  
  try {
    await db.execAsync('BEGIN TRANSACTION;');
    await callback(db);
    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }
}

/**
 * Check if database is initialized
 */
export function isDatabaseInitialized(): boolean {
  return databaseInstance !== null;
}

/**
 * Get database stats
 */
export async function getDatabaseStats(): Promise<{
  size: number;
  tables: Array<{ name: string; rowCount: number }>;
}> {
  const db = await getDatabase();
  
  // Get all table names
  const tables = await db.getAllAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
  );
  
  // Get row count for each table
  const tableStats = await Promise.all(
    tables.map(async (table) => {
      const result = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM ${table.name}`
      );
      return {
        name: table.name,
        rowCount: result?.count ?? 0,
      };
    })
  );
  
  // Get database file size (approximate)
  const pageCount = await db.getFirstAsync<{ page_count: number }>(
    'PRAGMA page_count'
  );
  const pageSize = await db.getFirstAsync<{ page_size: number }>(
    'PRAGMA page_size'
  );
  
  const size = (pageCount?.page_count ?? 0) * (pageSize?.page_size ?? 0);
  
  return {
    size,
    tables: tableStats,
  };
}

/**
 * Vacuum database (optimize and reclaim space)
 */
export async function vacuumDatabase(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync('VACUUM;');
  console.log('Database vacuumed successfully');
}
