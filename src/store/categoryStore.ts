/**
 * Category Store
 * Zustand store for category management
 */

import { create } from 'zustand';
import type { Category, CategoryWithCount, CreateCategoryInput, UpdateCategoryInput } from '@/types';
import * as CategoryService from '@/services/database/categoryService';

interface CategoryState {
  // State
  categories: CategoryWithCount[];
  loading: boolean;
  error: string | null;
  selectedCategoryId: string | null;

  // Actions
  fetchCategories: () => Promise<void>;
  createCategory: (input: CreateCategoryInput) => Promise<Category>;
  updateCategory: (id: string, updates: UpdateCategoryInput) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  reorderCategories: (categoryIds: string[]) => Promise<void>;
  setSelectedCategory: (id: string | null) => void;
  clearError: () => void;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  // Initial state
  categories: [],
  loading: false,
  error: null,
  selectedCategoryId: null,

  // Fetch categories with task counts
  fetchCategories: async () => {
    const currentCategories = get().categories;
    // Only show loading if there are no categories yet (initial load)
    set({ loading: currentCategories.length === 0, error: null });
    try {
      const categories = await CategoryService.getCategoriesWithCount();
      set({ categories, loading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch categories',
        loading: false,
      });
    }
  },

  // Create new category
  createCategory: async (input: CreateCategoryInput) => {
    set({ error: null });
    try {
      const newCategory = await CategoryService.createCategory(input);
      
      // Refresh categories list
      await get().fetchCategories();
      
      return newCategory;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create category';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  // Update category
  updateCategory: async (id: string, updates: UpdateCategoryInput) => {
    set({ error: null });
    try {
      const updatedCategory = await CategoryService.updateCategory(id, updates);
      
      // Update category in local state
      set((state) => ({
        categories: state.categories.map((category) =>
          category.id === id
            ? { ...category, ...updatedCategory }
            : category
        ),
      }));
      
      return updatedCategory;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update category';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  // Delete category
  deleteCategory: async (id: string) => {
    set({ error: null });
    try {
      await CategoryService.deleteCategory(id);
      
      // Remove category from local state
      set((state) => ({
        categories: state.categories.filter((category) => category.id !== id),
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete category';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  // Reorder categories
  reorderCategories: async (categoryIds: string[]) => {
    set({ error: null });
    try {
      await CategoryService.reorderCategories(categoryIds);
      
      // Refresh categories to get updated order
      await get().fetchCategories();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to reorder categories';
      set({ error: errorMessage });
      throw new Error(errorMessage);
    }
  },

  // Set selected category
  setSelectedCategory: (id: string | null) => {
    set({ selectedCategoryId: id });
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },
}));

// Selectors for better performance
export const selectCategories = (state: CategoryState) => state.categories;
export const selectCategoryLoading = (state: CategoryState) => state.loading;
export const selectCategoryError = (state: CategoryState) => state.error;
export const selectSelectedCategoryId = (state: CategoryState) => state.selectedCategoryId;

// Filtered selectors
export const selectDefaultCategories = (state: CategoryState) =>
  state.categories.filter((category) => category.isDefault);

export const selectCustomCategories = (state: CategoryState) =>
  state.categories.filter((category) => !category.isDefault);

export const selectCategoryById = (id: string) => (state: CategoryState) =>
  state.categories.find((category) => category.id === id);
