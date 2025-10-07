---
trigger: always_on
---

# Database Rules - SQLite Schema & Operations

## Database Architecture
- **Engine**: SQLite with Expo SQLite
- **Location**: App's documents directory
- **Encryption**: SQLCipher for sensitive data (future enhancement)
- **Backup Strategy**: Daily local backups to secure storage
- **Migration Strategy**: Version-controlled incremental migrations

## Schema Design Principles
1. **Normalization**: Follow 3NF to reduce data redundancy
2. **Relationships**: Use foreign keys with CASCADE options
3. **Indexing**: Index all frequently queried columns
4. **Data Types**: Use appropriate SQLite types (INTEGER, TEXT, REAL, BLOB)
5. **Constraints**: NOT NULL, UNIQUE, CHECK constraints where appropriate

## Core Tables Schema

### tasks Table
```sql
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
    title TEXT NOT NULL CHECK(length(title) > 0 AND length(title) <= 255),
    description TEXT,
    due_date TEXT, -- ISO 8601 format with timezone
    due_time TEXT, -- HH:MM format
    priority INTEGER NOT NULL DEFAULT 2 CHECK(priority IN (1, 2, 3, 4)),
    status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo', 'in_progress', 'completed', 'archived')),
    category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
    parent_task_id TEXT REFERENCES tasks(id) ON DELETE CASCADE,
    is_recurring INTEGER DEFAULT 0 CHECK(is_recurring IN (0, 1)),
    recurrence_pattern TEXT, -- JSON string for recurrence rules
    completed_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
    sort_order INTEGER DEFAULT 0
);

-- Indexes
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_category_id ON tasks(category_id);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_parent_task_id ON tasks(parent_task_id);
CREATE INDEX idx_tasks_created_at ON tasks(created_at);
```

### categories Table
```sql
CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
    name TEXT NOT NULL UNIQUE CHECK(length(name) > 0 AND length(name) <= 50),
    color TEXT NOT NULL DEFAULT '#2196F3',
    icon TEXT DEFAULT 'folder',
    is_default INTEGER DEFAULT 0 CHECK(is_default IN (0, 1)),
    sort_order INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
);

-- Default categories
INSERT OR IGNORE INTO categories (id, name, color, icon, is_default, sort_order) VALUES 
('work', 'Work', '#FF5722', 'briefcase', 1, 1),
('personal', 'Personal', '#4CAF50', 'person', 1, 2),
('shopping', 'Shopping', '#FF9800', 'shopping-cart', 1, 3),
('health', 'Health', '#E91E63', 'heart', 1, 4),
('finance', 'Finance', '#9C27B0', 'attach-money', 1, 5);
```

### task_attachments Table
```sql
CREATE TABLE IF NOT EXISTS task_attachments (
    id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
    task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
);

CREATE INDEX idx_attachments_task_id ON task_attachments(task_id);
```

### notifications Table
```sql
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
    task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    notification_id TEXT NOT NULL, -- Expo notification identifier
    scheduled_at TEXT NOT NULL,
    notification_type TEXT NOT NULL CHECK(notification_type IN ('due_date', 'reminder', 'recurring')),
    is_sent INTEGER DEFAULT 0 CHECK(is_sent IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
);

CREATE INDEX idx_notifications_task_id ON notifications(task_id);
CREATE INDEX idx_notifications_scheduled_at ON notifications(scheduled_at);
```

### settings Table
```sql
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
);

-- Default settings
INSERT OR IGNORE INTO settings (key, value) VALUES 
('theme_mode', 'system'),
('default_reminder_time', '15'),
('notification_sound', 'default'),
('first_day_of_week', '0'),
('time_format', '24'),
('date_format', 'dd/mm/yyyy');
```

## Database Service Layer

### Connection Management
```typescript
// services/database/connection.ts
import * as SQLite from 'expo-sqlite';

export class DatabaseConnection {
  private static instance: SQLite.SQLiteDatabase;
  
  public static async getInstance(): Promise<SQLite.SQLiteDatabase> {
    if (!this.instance) {
      this.instance = await SQLite.openDatabaseAsync('taskmanager.db');
      await this.initializeDatabase();
    }
    return this.instance;
  }
  
  private static async initializeDatabase(): Promise<void> {
    const db = this.instance;
    
    // Enable foreign keys
    await db.execAsync('PRAGMA foreign_keys = ON;');
    
    // Create tables
    await this.createTables();
    
    // Run migrations
    await this.runMigrations();
  }
}
```

### CRUD Operations Pattern
```typescript
// services/database/taskService.ts
export class TaskService {
  private static async getDb(): Promise<SQLite.SQLiteDatabase> {
    return DatabaseConnection.getInstance();
  }
  
  static async create(task: CreateTaskInput): Promise<Task> {
    const db = await this.getDb();
    const id = generateId();
    
    const result = await db.runAsync(
      `INSERT INTO tasks (id, title, description, due_date, priority, category_id) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, task.title, task.description, task.dueDate, task.priority, task.categoryId]
    );
    
    return this.getById(id);
  }
  
  static async update(id: string, updates: UpdateTaskInput): Promise<Task> {
    const db = await this.getDb();
    
    // Build dynamic update query
    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    
    await db.runAsync(
      `UPDATE tasks SET ${setClause}, updated_at = datetime('now', 'utc') WHERE id = ?`,
      [...values, id]
    );
    
    return this.getById(id);
  }
  
  static async getAll(filters?: TaskFilters): Promise<Task[]> {
    const db = await this.getDb();
    let query = `
      SELECT t.*, c.name as category_name, c.color as category_color
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.status != 'archived'
    `;
    
    const params: any[] = [];
    
    if (filters?.categoryId) {
      query += ' AND t.category_id = ?';
      params.push(filters.categoryId);
    }
    
    if (filters?.status) {
      query += ' AND t.status = ?';
      params.push(filters.status);
    }
    
    if (filters?.dueDate) {
      query += ' AND date(t.due_date) = date(?)';
      params.push(filters.dueDate);
    }
    
    query += ' ORDER BY t.priority DESC, t.due_date ASC, t.created_at DESC';
    
    const result = await db.getAllAsync(query, params);
    return result.map(this.mapRowToTask);
  }
}
```

## Migration System
```typescript
// services/database/migrations.ts
export interface Migration {
  version: number;
  description: string;
  sql: string[];
}

export const migrations: Migration[] = [
  {
    version: 1,
    description: 'Initial schema',
    sql: [
      // CREATE TABLE statements here
    ]
  },
  {
    version: 2,
    description: 'Add recurrence support',
    sql: [
      'ALTER TABLE tasks ADD COLUMN is_recurring INTEGER DEFAULT 0',
      'ALTER TABLE tasks ADD COLUMN recurrence_pattern TEXT'
    ]
  }
];

export class MigrationRunner {
  static async runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
    // Get current version
    const currentVersion = await this.getCurrentVersion(db);
    
    // Run pending migrations
    for (const migration of migrations) {
      if (migration.version > currentVersion) {
        console.log(`Running migration ${migration.version}: ${migration.description}`);
        
        for (const sql of migration.sql) {
          await db.execAsync(sql);
        }
        
        await this.setVersion(db, migration.version);
      }
    }
  }
}
```

## Query Performance Guidelines
1. **Use Indexes**: Index columns used in WHERE, ORDER BY, and JOIN clauses
2. **Limit Results**: Use LIMIT for paginated queries
3. **Avoid SELECT ***: Select only needed columns
4. **Use Transactions**: Group related operations in transactions
5. **Prepared Statements**: Use parameterized queries to prevent SQL injection

## Data Validation Rules
1. **Input Sanitization**: Validate all inputs before database operations
2. **Type Checking**: Ensure proper TypeScript types for all database operations
3. **Constraint Validation**: Let database constraints catch invalid data
4. **Business Logic**: Implement business rules in service layer, not in database
5. **Error Handling**: Wrap all database operations in try/catch blocks

## Backup & Recovery
```typescript
// services/database/backup.ts
export class BackupService {
  static async createBackup(): Promise<string> {
    const db = await DatabaseConnection.getInstance();
    const backupPath = `${FileSystem.documentDirectory}backups/backup_${Date.now()}.db`;
    
    // Copy database file
    await FileSystem.copyAsync({
      from: db.databaseName,
      to: backupPath
    });
    
    return backupPath;
  }
  
  static async restoreBackup(backupPath: string): Promise<void> {
    // Implementation for restore
  }
}
```

## Testing Database Operations
- **Unit Tests**: Test each service method with mock data
- **Integration Tests**: Test with real SQLite database
- **Migration Tests**: Verify migrations work correctly
- **Performance Tests**: Ensure queries meet performance requirements