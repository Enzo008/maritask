/**
 * Navigation Types
 * Type definitions for Expo Router navigation
 */

// Root Stack Param List
export type RootStackParamList = {
  '(tabs)': undefined;
  'modal': undefined;
  'task/[id]': { id: string };
  'task/create': { categoryId?: string; parentTaskId?: string };
  'task/edit/[id]': { id: string };
  'category/[id]': { id: string };
  'category/create': undefined;
  '(modals)/search': undefined;
  '(modals)/filters': { currentFilters?: string }; // JSON string of filters
};

// Tab Param List
export type TabParamList = {
  index: undefined; // Today screen
  calendar: undefined;
  categories: undefined;
  settings: undefined;
};

// Screen Names (for type-safe navigation)
export const SCREEN_NAMES = {
  // Tabs
  TODAY: 'index' as const,
  CALENDAR: 'calendar' as const,
  CATEGORIES: 'categories' as const,
  SETTINGS: 'settings' as const,
  
  // Task Screens
  TASK_DETAIL: 'task/[id]' as const,
  TASK_CREATE: 'task/create' as const,
  TASK_EDIT: 'task/edit/[id]' as const,
  
  // Category Screens
  CATEGORY_DETAIL: 'category/[id]' as const,
  CATEGORY_CREATE: 'category/create' as const,
  
  // Modals
  MODAL: 'modal' as const,
  SEARCH: '(modals)/search' as const,
  FILTERS: '(modals)/filters' as const,
} as const;

// Navigation Props Helper Types
export type ScreenProps<T extends keyof RootStackParamList> = {
  route: {
    params: RootStackParamList[T];
  };
};

// Tab Bar Icon Props
export interface TabBarIconProps {
  focused: boolean;
  color: string;
  size: number;
}

// Navigation State
export interface NavigationState {
  index: number;
  routes: Array<{
    key: string;
    name: string;
    params?: any;
  }>;
}

// Deep Link Configuration
export interface DeepLinkConfig {
  screens: {
    [key: string]: string | DeepLinkConfig;
  };
}

// Linking Configuration for Expo Router
export const LINKING_CONFIG: DeepLinkConfig = {
  screens: {
    '(tabs)': {
      screens: {
        index: 'today',
        calendar: 'calendar',
        categories: 'categories',
        settings: 'settings',
      },
    },
    'task/[id]': 'task/:id',
    'task/create': 'task/create',
    'task/edit/[id]': 'task/edit/:id',
    'category/[id]': 'category/:id',
    'category/create': 'category/create',
    modal: 'modal',
  },
};
