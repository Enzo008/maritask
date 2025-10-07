/**
 * Category Service
 * CRUD operations for categories
 */

import { getDatabase } from './connection';
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
  CategoryFilters,
  CategoryRow,
  CategoryWithCount,
} from '@/types';

/**
 * Map database row to Category object
 */
function mapRowToCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    icon: row.icon,
    isDefault: row.is_default === 1,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Generate unique ID
 */
function generateId(): string {
  return `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new category
 */
export async function createCategory(input: CreateCategoryInput): Promise<Category> {
  const db = await getDatabase();
  const id = input.id || generateId();

  try {
    await db.runAsync(
      `INSERT INTO categories (id, name, color, icon, is_default)
       VALUES (?, ?, ?, ?, ?)`,
      [id, input.name, input.color, input.icon, input.isDefault ? 1 : 0]
    );

    const category = await getCategoryById(id);
    if (!category) {
      throw new Error('Failed to create category');
    }

    return category;
  } catch (error) {
    console.error('CategoryService.createCategory error:', error);
    throw new Error(`Failed to create category: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get category by ID
 */
export async function getCategoryById(id: string): Promise<Category | null> {
  const db = await getDatabase();

  try {
    const row = await db.getFirstAsync<CategoryRow>(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );

    return row ? mapRowToCategory(row) : null;
  } catch (error) {
    console.error('CategoryService.getCategoryById error:', error);
    throw new Error('Failed to get category');
  }
}

/**
 * Get all categories with optional filters
 */
export async function getAllCategories(filters?: CategoryFilters): Promise<Category[]> {
  const db = await getDatabase();

  try {
    let query = 'SELECT * FROM categories WHERE 1=1';
    const params: any[] = [];

    if (filters?.isDefault !== undefined) {
      query += ' AND is_default = ?';
      params.push(filters.isDefault ? 1 : 0);
    }

    if (filters?.search) {
      query += ' AND name LIKE ?';
      params.push(`%${filters.search}%`);
    }

    query += ' ORDER BY sort_order ASC, name ASC';

    const rows = await db.getAllAsync<CategoryRow>(query, params);
    return rows.map(mapRowToCategory);
  } catch (error) {
    console.error('CategoryService.getAllCategories error:', error);
    throw new Error('Failed to get categories');
  }
}

/**
 * Get categories with task counts
 */
export async function getCategoriesWithCount(): Promise<CategoryWithCount[]> {
  const db = await getDatabase();

  try {
    const query = `
      SELECT 
        c.*,
        COUNT(t.id) as task_count,
        SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_count,
        SUM(CASE WHEN t.status IN ('todo', 'in_progress') THEN 1 ELSE 0 END) as active_count
      FROM categories c
      LEFT JOIN tasks t ON c.id = t.category_id
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC
    `;

    const rows = await db.getAllAsync<
      CategoryRow & {
        task_count: number;
        completed_count: number;
        active_count: number;
      }
    >(query);

    return rows.map((row) => ({
      ...mapRowToCategory(row),
      taskCount: row.task_count,
      completedCount: row.completed_count,
      activeCount: row.active_count,
    }));
  } catch (error) {
    console.error('CategoryService.getCategoriesWithCount error:', error);
    throw new Error('Failed to get categories with count');
  }
}

/**
 * Update a category
 */
export async function updateCategory(
  id: string,
  updates: UpdateCategoryInput
): Promise<Category> {
  const db = await getDatabase();

  try {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.color !== undefined) {
      fields.push('color = ?');
      values.push(updates.color);
    }
    if (updates.icon !== undefined) {
      fields.push('icon = ?');
      values.push(updates.icon);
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
      `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    const category = await getCategoryById(id);
    if (!category) {
      throw new Error('Category not found after update');
    }

    return category;
  } catch (error) {
    console.error('CategoryService.updateCategory error:', error);
    throw new Error('Failed to update category');
  }
}

/**
 * Delete a category
 */
export async function deleteCategory(id: string): Promise<void> {
  const db = await getDatabase();

  try {
    // Check if it's a default category
    const category = await getCategoryById(id);
    if (category?.isDefault) {
      throw new Error('Cannot delete default category');
    }

    await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
  } catch (error) {
    console.error('CategoryService.deleteCategory error:', error);
    throw new Error('Failed to delete category');
  }
}

/**
 * Reorder categories
 */
export async function reorderCategories(categoryIds: string[]): Promise<void> {
  const db = await getDatabase();

  try {
    // Update sort_order for each category
    for (let i = 0; i < categoryIds.length; i++) {
      await db.runAsync(
        'UPDATE categories SET sort_order = ? WHERE id = ?',
        [i, categoryIds[i]]
      );
    }
  } catch (error) {
    console.error('CategoryService.reorderCategories error:', error);
    throw new Error('Failed to reorder categories');
  }
}
