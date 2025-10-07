/**
 * Category Types
 * Type definitions for task categories
 */

// Main Category Interface
export interface Category {
  id: string;
  name: string;
  color: string; // Hex color code
  icon: string; // Icon name from MaterialCommunityIcons
  isDefault: boolean; // System default categories cannot be deleted
  sortOrder: number;
  createdAt: string; // ISO 8601 datetime string
  updatedAt: string; // ISO 8601 datetime string
}

// Category with Task Count
export interface CategoryWithCount extends Category {
  taskCount: number;
  completedCount: number;
  activeCount: number;
}

// Create Category Input
export type CreateCategoryInput = Omit<
  Category,
  'id' | 'createdAt' | 'updatedAt' | 'sortOrder'
> & {
  id?: string; // Optional for client-side generation
};

// Update Category Input
export type UpdateCategoryInput = Partial<
  Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'isDefault'>
>;

// Category Filters
export interface CategoryFilters {
  isDefault?: boolean;
  search?: string; // Search in name
}

// Default Category IDs (system categories)
export const DEFAULT_CATEGORY_IDS = {
  WORK: 'work',
  PERSONAL: 'personal',
  SHOPPING: 'shopping',
  HEALTH: 'health',
  FINANCE: 'finance',
} as const;

// Default Categories Data
export const DEFAULT_CATEGORIES: Omit<Category, 'createdAt' | 'updatedAt'>[] = [
  {
    id: DEFAULT_CATEGORY_IDS.WORK,
    name: 'Work',
    color: '#FF5722',
    icon: 'briefcase',
    isDefault: true,
    sortOrder: 1,
  },
  {
    id: DEFAULT_CATEGORY_IDS.PERSONAL,
    name: 'Personal',
    color: '#4CAF50',
    icon: 'account',
    isDefault: true,
    sortOrder: 2,
  },
  {
    id: DEFAULT_CATEGORY_IDS.SHOPPING,
    name: 'Shopping',
    color: '#FF9800',
    icon: 'cart',
    isDefault: true,
    sortOrder: 3,
  },
  {
    id: DEFAULT_CATEGORY_IDS.HEALTH,
    name: 'Health',
    color: '#E91E63',
    icon: 'heart-pulse',
    isDefault: true,
    sortOrder: 4,
  },
  {
    id: DEFAULT_CATEGORY_IDS.FINANCE,
    name: 'Finance',
    color: '#9C27B0',
    icon: 'cash',
    isDefault: true,
    sortOrder: 5,
  },
];

// Available icons for categories
export const CATEGORY_ICONS = [
  'briefcase',
  'account',
  'cart',
  'heart-pulse',
  'cash',
  'school',
  'dumbbell',
  'home',
  'account-group',
  'airplane',
  'book',
  'car',
  'food',
  'gamepad',
  'music',
  'palette',
  'phone',
  'star',
  'wrench',
  'lightbulb',
] as const;

export type CategoryIcon = typeof CATEGORY_ICONS[number];

// Predefined color palette for categories
export const CATEGORY_COLOR_PALETTE = [
  '#FF5722', // Deep Orange
  '#4CAF50', // Green
  '#FF9800', // Orange
  '#E91E63', // Pink
  '#9C27B0', // Purple
  '#3F51B5', // Indigo
  '#00BCD4', // Cyan
  '#795548', // Brown
  '#009688', // Teal
  '#FFC107', // Amber
  '#8BC34A', // Light Green
  '#673AB7', // Deep Purple
  '#03A9F4', // Light Blue
  '#CDDC39', // Lime
  '#FF5252', // Red
  '#536DFE', // Indigo Accent
] as const;

export type CategoryColor = typeof CATEGORY_COLOR_PALETTE[number];
