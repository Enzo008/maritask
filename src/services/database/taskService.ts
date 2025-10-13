/**
 * Task Service
 * CRUD operations for tasks
 */

import type {
    CreateTaskInput,
    Task,
    TaskFilters,
    TaskRow,
    TaskWithCategory,
    UpdateTaskInput,
} from '@/types';
import { getTodayStringUTC } from '@/utils/dateUtils';
import { getDatabase } from './connection';

/**
 * Map database row to Task object
 */
function mapRowToTask(row: any): Task {
  // Parse notification_ids from JSON string
  let notificationIds: string[] = [];
  try {
    notificationIds = row.notification_ids ? JSON.parse(row.notification_ids) : [];
  } catch (error) {
    console.error('Failed to parse notification_ids:', error);
    notificationIds = [];
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    startDate: row.start_date,
    startTime: row.start_time || null,
    priority: row.priority as 1 | 2 | 3 | 4,
    status: row.status as 'todo' | 'in_progress' | 'completed' | 'archived',
    categoryId: row.category_id,
    parentTaskId: row.parent_task_id,
    isRecurring: row.is_recurring === 1,
    recurrencePattern: row.recurrence_pattern ? JSON.parse(row.recurrence_pattern) : null,
    notificationId: row.notification_id || null, // Deprecated
    notificationIds: notificationIds,
    completedAt: row.completed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    sortOrder: row.sort_order,
  };
}

/**
 * Generate unique ID
 */
function generateId(): string {
  return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new task
 */
export async function createTask(input: CreateTaskInput): Promise<Task> {
  const db = await getDatabase();
  const id = input.id || generateId();

  try {
    await db.runAsync(
      `INSERT INTO tasks (
        id, title, description, start_date, start_time, priority, status,
        category_id, parent_task_id, is_recurring, recurrence_pattern
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.title,
        input.description,
        input.startDate,
        input.startTime,
        input.priority,
        input.status,
        input.categoryId,
        input.parentTaskId,
        input.isRecurring ? 1 : 0,
        input.recurrencePattern ? JSON.stringify(input.recurrencePattern) : null,
      ]
    );

    const task = await getTaskById(id);
    if (!task) {
      throw new Error('Failed to create task');
    }

    return task;
  } catch (error) {
    console.error('TaskService.createTask error:', error);
    throw new Error(`Failed to create task: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get task by ID
 */
export async function getTaskById(id: string): Promise<Task | null> {
  const db = await getDatabase();

  try {
    const row = await db.getFirstAsync<TaskRow>(
      'SELECT * FROM tasks WHERE id = ?',
      [id]
    );

    return row ? mapRowToTask(row) : null;
  } catch (error) {
    console.error('TaskService.getTaskById error:', error);
    throw new Error('Failed to get task');
  }
}

/**
 * Get all tasks with optional filters
 */
export async function getAllTasks(filters?: TaskFilters): Promise<Task[]> {
  const db = await getDatabase();

  try {
    let query = 'SELECT * FROM tasks WHERE 1=1';
    const params: any[] = [];

    // Apply filters
    if (filters?.status) {
      if (Array.isArray(filters.status)) {
        query += ` AND status IN (${filters.status.map(() => '?').join(',')})`;
        params.push(...filters.status);
      } else {
        query += ' AND status = ?';
        params.push(filters.status);
      }
    }

    if (filters?.priority) {
      if (Array.isArray(filters.priority)) {
        query += ` AND priority IN (${filters.priority.map(() => '?').join(',')})`;
        params.push(...filters.priority);
      } else {
        query += ' AND priority = ?';
        params.push(filters.priority);
      }
    }

    if (filters?.categoryId) {
      if (Array.isArray(filters.categoryId)) {
        query += ` AND category_id IN (${filters.categoryId.map(() => '?').join(',')})`;
        params.push(...filters.categoryId);
      } else {
        query += ' AND category_id = ?';
        params.push(filters.categoryId);
      }
    }

    if (filters?.dueDate) {
      query += ' AND date(start_date) = date(?)';
      params.push(filters.dueDate);
    }

    if (filters?.dueDateRange) {
      query += ' AND date(start_date) BETWEEN date(?) AND date(?)';
      params.push(filters.dueDateRange.start, filters.dueDateRange.end);
    }

    if (filters?.search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm);
    }

    if (filters?.isRecurring !== undefined) {
      query += ' AND is_recurring = ?';
      params.push(filters.isRecurring ? 1 : 0);
    }

    if (filters?.parentTaskId !== undefined) {
      if (filters.parentTaskId === null) {
        query += ' AND parent_task_id IS NULL';
      } else {
        query += ' AND parent_task_id = ?';
        params.push(filters.parentTaskId);
      }
    }

    // Standard ordering: start_date (planned date) first, then priority, then creation order
    query += ' ORDER BY start_date ASC, priority DESC, created_at ASC';

    const rows = await db.getAllAsync<TaskRow>(query, params);
    return rows.map(mapRowToTask);
  } catch (error) {
    console.error('TaskService.getAllTasks error:', error);
    throw new Error('Failed to get tasks');
  }
}

/**
 * Get tasks with category information
 */
export async function getTasksWithCategory(filters?: TaskFilters): Promise<TaskWithCategory[]> {
  const db = await getDatabase();

  try {
    let query = `
      SELECT 
        t.*,
        c.name as category_name,
        c.color as category_color
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];

    // Apply same filters as getAllTasks
    if (filters?.status) {
      if (Array.isArray(filters.status)) {
        query += ` AND t.status IN (${filters.status.map(() => '?').join(',')})`;
        params.push(...filters.status);
      } else {
        query += ' AND t.status = ?';
        params.push(filters.status);
      }
    }

    if (filters?.priority) {
      if (Array.isArray(filters.priority)) {
        query += ` AND t.priority IN (${filters.priority.map(() => '?').join(',')})`;
        params.push(...filters.priority);
      } else {
        query += ' AND t.priority = ?';
        params.push(filters.priority);
      }
    }

    if (filters?.categoryId) {
      if (Array.isArray(filters.categoryId)) {
        query += ` AND t.category_id IN (${filters.categoryId.map(() => '?').join(',')})`;
        params.push(...filters.categoryId);
      } else {
        query += ' AND t.category_id = ?';
        params.push(filters.categoryId);
      }
    }

    if (filters?.dueDate) {
      query += ' AND date(t.start_date) = date(?)';
      params.push(filters.dueDate);
    }

    if (filters?.dueDateRange) {
      query += ' AND date(t.start_date) BETWEEN date(?) AND date(?)';
      params.push(filters.dueDateRange.start, filters.dueDateRange.end);
    }

    if (filters?.search) {
      query += ' AND (t.title LIKE ? OR t.description LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY t.start_date ASC, t.priority DESC, t.created_at ASC';

    const rows = await db.getAllAsync<TaskRow & { category_name: string | null; category_color: string | null }>(
      query,
      params
    );

    return rows.map((row) => ({
      ...mapRowToTask(row),
      categoryName: row.category_name,
      categoryColor: row.category_color,
    }));
  } catch (error) {
    console.error('TaskService.getTasksWithCategory error:', error);
    throw new Error('Failed to get tasks with category');
  }
}

/**
 * Update a task
 */
export async function updateTask(id: string, updates: UpdateTaskInput): Promise<Task> {
  const db = await getDatabase();

  try {
    const fields: string[] = [];
    const values: any[] = [];

    // Build dynamic update query
    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.startTime !== undefined) {
      fields.push('start_time = ?');
      values.push(updates.startTime);
    }
    if (updates.notificationId !== undefined) {
      fields.push('notification_id = ?');
      values.push(updates.notificationId);
    }
    if (updates.notificationIds !== undefined) {
      fields.push('notification_ids = ?');
      values.push(JSON.stringify(updates.notificationIds));
    }
    if (updates.priority !== undefined) {
      fields.push('priority = ?');
      values.push(updates.priority);
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);

      // Set completed_at when marking as completed
      if (updates.status === 'completed') {
        fields.push('completed_at = ?');
        values.push(new Date().toISOString());
      } else {
        fields.push('completed_at = ?');
        values.push(null);
      }
    }
    if (updates.categoryId !== undefined) {
      fields.push('category_id = ?');
      values.push(updates.categoryId);
    }
    if (updates.parentTaskId !== undefined) {
      fields.push('parent_task_id = ?');
      values.push(updates.parentTaskId);
    }
    if (updates.isRecurring !== undefined) {
      fields.push('is_recurring = ?');
      values.push(updates.isRecurring ? 1 : 0);
    }
    if (updates.recurrencePattern !== undefined) {
      fields.push('recurrence_pattern = ?');
      values.push(updates.recurrencePattern ? JSON.stringify(updates.recurrencePattern) : null);
    }
    if (updates.sortOrder !== undefined) {
      fields.push('sort_order = ?');
      values.push(updates.sortOrder);
    }

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);

    await db.runAsync(
      `UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    const task = await getTaskById(id);
    if (!task) {
      throw new Error('Task not found after update');
    }

    return task;
  } catch (error) {
    console.error('TaskService.updateTask error:', error);
    throw new Error('Failed to update task');
  }
}

/**
 * Delete a task
 */
export async function deleteTask(id: string): Promise<void> {
  const db = await getDatabase();

  try {
    await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
  } catch (error) {
    console.error('TaskService.deleteTask error:', error);
    throw new Error('Failed to delete task');
  }
}

/**
 * Toggle task completion status
 */
export async function toggleTaskCompletion(id: string): Promise<Task> {
  const task = await getTaskById(id);
  if (!task) {
    throw new Error('Task not found');
  }

  const newStatus = task.status === 'completed' ? 'todo' : 'completed';
  return updateTask(id, { status: newStatus });
}

/**
 * Get subtasks for a parent task
 */
export async function getSubtasks(parentTaskId: string): Promise<Task[]> {
  return getAllTasks({ parentTaskId });
}

/**
 * Get tasks starting today (planned for today)
 * Dates are stored in UTC, so we convert today to UTC for comparison
 * Returns ALL tasks for today (including completed) for better context
 */
export async function getTasksDueToday(): Promise<TaskWithCategory[]> {
  const db = await getDatabase();
  const todayUTC = getTodayStringUTC(); // Get today in UTC for DB query

  try {
    const query = `
      SELECT 
        t.*,
        c.name as category_name,
        c.color as category_color
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.start_date = ?
      ORDER BY 
        CASE 
          WHEN t.status = 'completed' THEN 1 
          ELSE 0 
        END,
        t.priority DESC, 
        t.created_at ASC
    `;

    const rows = await db.getAllAsync(query, [todayUTC]);
    return rows.map((row: any) => ({
      ...mapRowToTask(row),
      categoryName: row.category_name,
      categoryColor: row.category_color,
    }));
  } catch (error) {
    console.error('TaskService.getTasksDueToday error:', error);
    throw new Error('Failed to fetch tasks for today');
  }
}

/**
 * Get overdue tasks
 */
export async function getOverdueTasks(): Promise<TaskWithCategory[]> {
  const db = await getDatabase();

  try {
    const query = `
      SELECT 
        t.*,
        c.name as category_name,
        c.color as category_color
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.due_date < date('now')
        AND t.status IN ('todo', 'in_progress')
      ORDER BY t.due_date ASC
    `;

    const rows = await db.getAllAsync<TaskRow & { category_name: string | null; category_color: string | null }>(query);

    return rows.map((row) => ({
      ...mapRowToTask(row),
      categoryName: row.category_name,
      categoryColor: row.category_color,
    }));
  } catch (error) {
    console.error('TaskService.getOverdueTasks error:', error);
    throw new Error('Failed to get overdue tasks');
  }
}
