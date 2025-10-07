---
trigger: always_on
---

# Structure Rules - Task Manager App

## Project Folder Structure

```
TaskManager/
├── app/                        # Expo Router screens (file-based routing)
│   ├── _layout.tsx            # Root layout with providers
│   ├── index.tsx              # Home/Dashboard screen
│   ├── (tabs)/                # Tab navigation group
│   │   ├── _layout.tsx        # Tab navigator setup
│   │   ├── today.tsx          # Today's tasks
│   │   ├── calendar.tsx       # Calendar views
│   │   ├── categories.tsx     # Categories management
│   │   └── settings.tsx       # App settings
│   ├── task/                  # Task-related screens
│   │   ├── [id].tsx          # Task detail screen
│   │   ├── create.tsx        # Create new task
│   │   └── edit/[id].tsx     # Edit existing task
│   ├── category/              # Category management
│   │   ├── create.tsx        # Create category
│   │   └── [id].tsx          # Category detail
│   └── (modals)/              # Modal screens group
│       ├── _layout.tsx        # Modal navigator
│       ├── search.tsx         # Search modal
│       └── filters.tsx        # Filters modal
├── src/
│   ├── components/            # Reusable UI components
│   │   ├── ui/               # Base UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   └── index.ts       # Barrel export
│   │   ├── forms/            # Form-specific components
│   │   │   ├── TaskForm.tsx
│   │   │   ├── CategoryForm.tsx
│   │   │   └── index.ts
│   │   ├── calendar/         # Calendar components
│   │   │   ├── CalendarView.tsx
│   │   │   ├── DayView.tsx
│   │   │   ├── WeekView.tsx
│   │   │   ├── MonthView.tsx
│   │   │   └── index.ts
│   │   ├── tasks/            # Task-specific components
│   │   │   ├── TaskItem.tsx
│   │   │   ├── TaskList.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   ├── PriorityBadge.tsx
│   │   │   └── index.ts
│   │   └── navigation/       # Navigation components
│   │       ├── TabBar.tsx
│   │       └── index.ts
│   ├── store/               # Zustand state management
│   │   ├── taskStore.ts     # Tasks state
│   │   ├── categoryStore.ts # Categories state
│   │   ├── settingsStore.ts # App settings
│   │   ├── themeStore.ts    # Theme management
│   │   └── index.ts         # Store exports
│   ├── services/            # Data layer & external services
│   │   ├── database/        # SQLite operations
│   │   │   ├── schema.ts    # DB schema definitions
│   │   │   ├── migrations.ts # DB migrations
│   │   │   ├── taskService.ts # Task CRUD operations
│   │   │   ├── categoryService.ts # Category operations
│   │   │   └── index.ts
│   │   ├── notifications/   # Notification services
│   │   │   ├── notificationService.ts
│   │   │   ├── scheduler.ts
│   │   │   └── index.ts
│   │   └── storage/         # Storage services
│   │       ├── secureStorage.ts
│   │       └── index.ts
│   ├── hooks/              # Custom React hooks
│   │   ├── useDatabase.ts  # Database connection hook
│   │   ├── useTasks.ts     # Tasks data hooks
│   │   ├── useCategories.ts # Categories data hooks
│   │   ├── useNotifications.ts # Notifications hook
│   │   ├── useTheme.ts     # Theme hook
│   │   └── index.ts
│   ├── utils/              # Pure utility functions
│   │   ├── dateUtils.ts    # Date manipulation helpers
│   │   ├── formatters.ts   # Data formatting
│   │   ├── validators.ts   # Input validation
│   │   ├── constants.ts    # App constants
│   │   └── index.ts
│   ├── constants/          # App-wide constants
│   │   ├── colors.ts       # Color palette
│   │   ├── themes.ts       # Theme definitions
│   │   ├── dimensions.ts   # Spacing, sizes
│   │   ├── fonts.ts        # Typography
│   │   └── index.ts
│   └── types/              # TypeScript type definitions
│       ├── task.ts         # Task-related types
│       ├── category.ts     # Category types
│       ├── navigation.ts   # Navigation types
│       ├── database.ts     # Database types
│       └── index.ts        # Type exports
├── assets/                 # Static assets
│   ├── images/            # App images
│   ├── icons/             # Custom icons
│   ├── fonts/             # Custom fonts
│   └── sounds/            # Sound files for notifications
├── __tests__/             # Test files
│   ├── components/        # Component tests
│   ├── hooks/             # Hook tests
│   ├── services/          # Service tests
│   └── utils/             # Utility tests
└── docs/                  # Documentation
    ├── api.md             # API documentation
    ├── deployment.md      # Deployment guide
    └── development.md     # Development guide
```

## Naming Conventions

### Files & Folders
- **Components**: PascalCase (TaskItem.tsx)
- **Hooks**: camelCase with 'use' prefix (useTasks.ts)
- **Services**: camelCase with service suffix (taskService.ts)
- **Utils**: camelCase descriptive names (dateUtils.ts)
- **Types**: camelCase with .ts extension (task.ts)
- **Screens**: camelCase for routes ([id].tsx, create.tsx)
- **Folders**: kebab-case or camelCase consistently

### Component Structure
```typescript
// TaskItem.tsx
interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ 
  task, 
  onToggle, 
  onEdit, 
  onDelete 
}) => {
  // Component logic
  return (
    // JSX
  );
};

export default TaskItem;
```

### Hook Structure
```typescript
// useTasks.ts
export const useTasks = () => {
  // Hook logic
  return {
    tasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
    loading,
    error
  };
};
```

### Service Structure
```typescript
// taskService.ts
export class TaskService {
  static async create(task: CreateTaskInput): Promise<Task> {
    // Implementation
  }
  
  static async update(id: string, updates: UpdateTaskInput): Promise<Task> {
    // Implementation
  }
  
  // More methods
}
```

## Import/Export Rules

### Absolute Imports Configuration
```typescript
// tsconfig.json paths
{
  "paths": {
    "@/*": ["./src/*"],
    "@/components/*": ["./src/components/*"],
    "@/hooks/*": ["./src/hooks/*"],
    "@/services/*": ["./src/services/*"],
    "@/store/*": ["./src/store/*"],
    "@/types/*": ["./src/types/*"],
    "@/utils/*": ["./src/utils/*"],
    "@/constants/*": ["./src/constants/*"]
  }
}
```

### Import Order
1. React & React Native
2. Third-party libraries
3. Internal absolute imports (@/)
4. Relative imports (./ ../)
5. Type imports (separate section)

```typescript
import React from 'react';
import { View, Text } from 'react-native';
import { format } from 'date-fns';

import { Button } from '@/components/ui';
import { useTasks } from '@/hooks';
import { TaskService } from '@/services/database';

import { TaskItem } from './TaskItem';
import { styles } from './styles';

import type { Task, Category } from '@/types';
```

## Code Organization Principles

1. **Single Responsibility**: Each file has one clear purpose
2. **Barrel Exports**: Use index.ts files for clean imports
3. **Co-location**: Related files stay close together
4. **Layered Architecture**: Clear separation of concerns
5. **Feature-based Grouping**: Group by feature when it makes sense