---
trigger: always_on
---

# Project Structure

## Directory Organization

```
taskmanager/
├── app/                          # Expo Router screens (file-based routing)
│   ├── (tabs)/                   # Tab navigation group
│   │   ├── _layout.tsx           # Tab navigator configuration
│   │   ├── index.tsx             # Today screen (home)
│   │   ├── calendar.tsx          # Calendar views
│   │   ├── categories.tsx        # Category management
│   │   └── settings.tsx          # App settings
│   ├── task/                     # Task-related screens
│   │   ├── [id].tsx              # Task detail (dynamic route)
│   │   ├── create.tsx            # Create new task
│   │   └── edit/[id].tsx         # Edit task
│   ├── category/                 # Category screens
│   ├── _layout.tsx               # Root layout (providers)
│   └── modal.tsx                 # Modal example
│
├── src/                          # Source code (use @/ alias)
│   ├── components/               # React components
│   │   ├── ui/                   # Base UI components (Button, Card, Input, etc.)
│   │   ├── tasks/                # Task-specific components (TaskItem, TaskList, etc.)
│   │   ├── calendar/             # Calendar components
│   │   ├── categories/           # Category components
│   │   ├── forms/                # Form components
│   │   ├── filters/              # Filter UI
│   │   ├── search/               # Search UI
│   │   ├── settings/             # Settings UI
│   │   └── navigation/           # Navigation components
│   │
│   ├── constants/                # Design system constants
│   │   ├── colors.ts             # Color palette (light/dark)
│   │   ├── typography.ts         # Typography scale
│   │   ├── spacing.ts            # Spacing system (8pt grid)
│   │   ├── dimensions.ts         # Component dimensions
│   │   ├── themes.ts             # React Native Paper themes
│   │   └── index.ts              # Barrel export
│   │
│   ├── hooks/                    # Custom React hooks
│   │   ├── useNotifications.ts   # Notification management
│   │   ├── useSearch.ts          # Search functionality
│   │   ├── useFilters.ts         # Filter management
│   │   └── useSmartLists.ts      # Smart list logic
│   │
│   ├── services/                 # Business logic & external services
│   │   ├── database/             # SQLite operations
│   │   │   ├── connection.ts     # DB connection singleton
│   │   │   ├── schema.ts         # SQL schema definitions
│   │   │   ├── migrations.ts     # Migration system
│   │   │   ├── taskService.ts    # Task CRUD operations
│   │   │   └── categoryService.ts # Category CRUD
│   │   ├── notifications/        # Notification services
│   │   │   ├── notificationService.ts      # Core notification logic
│   │   │   └── taskNotificationService.ts  # Task-specific notifications
│   │   ├── recurrence/           # Recurring task logic
│   │   └── storage/              # AsyncStorage wrappers
│   │
│   ├── store/                    # Zustand state management
│   │   ├── taskStore.ts          # Task state & actions
│   │   ├── categoryStore.ts      # Category state
│   │   ├── themeStore.ts         # Theme state (persisted)
│   │   └── index.ts              # Barrel export
│   │
│   ├── types/                    # TypeScript type definitions
│   │   ├── task.ts               # Task types & interfaces
│   │   ├── category.ts           # Category types
│   │   ├── notification.ts       # Notification types
│   │   ├── database.ts           # Database row types
│   │   ├── navigation.ts         # Navigation param types
│   │   └── index.ts              # Barrel export
│   │
│   └── utils/                    # Utility functions
│       ├── dateUtils.ts          # Date manipulation (date-fns wrappers)
│       └── index.ts              # Barrel export
│
├── assets/                       # Static assets
│   └── images/                   # Images, icons, splash screens
│
├── .kiro/                        # Kiro AI configuration
│   └── steering/                 # Steering documents (this file)
│
├── app.config.ts                 # Expo configuration
├── tsconfig.json                 # TypeScript configuration
├── metro.config.js               # Metro bundler config
├── package.json                  # Dependencies & scripts
└── README.md                     # Project documentation
```

## Key Architectural Patterns

### File-Based Routing (Expo Router)
- Routes defined by file structure in `app/` directory
- `(tabs)` = route group (doesn't appear in URL)
- `[id]` = dynamic route parameter
- `_layout.tsx` = layout wrapper for nested routes

### Absolute Imports
- Use `@/` alias for all imports from `src/`
- Example: `import { Button } from '@/components/ui'`
- Configured in `tsconfig.json` and `metro.config.js`

### Component Organization
- **UI components**: Generic, reusable (Button, Card, Input)
- **Feature components**: Domain-specific (TaskItem, CategoryCard)
- Each component exports as default and named export
- Use barrel exports (`index.ts`) for clean imports

### State Management
- **Zustand stores**: Global state (tasks, categories, theme)
- **React Hook Form**: Form state (task creation/editing)
- **Local state**: Component-specific state (useState)

### Data Flow
1. **UI Component** → calls action from Zustand store
2. **Store Action** → calls service function
3. **Service** → performs database operation
4. **Service** → returns result
5. **Store** → updates state
6. **UI** → re-renders with new data

### Database Layer
- **Connection**: Singleton pattern, single DB instance
- **Services**: CRUD operations for each entity
- **Migrations**: Version-controlled schema changes
- **Transactions**: Used for multi-step operations

### Type Safety
- Strict TypeScript mode enabled
- No `any` types allowed
- Explicit return types on functions
- Zod schemas for runtime validation

## Naming Conventions

- **Files**: PascalCase for components (`TaskItem.tsx`), camelCase for utilities (`dateUtils.ts`)
- **Components**: PascalCase (`TaskItem`, `Button`)
- **Functions**: camelCase (`createTask`, `formatDate`)
- **Constants**: SCREAMING_SNAKE_CASE for true constants, camelCase for objects
- **Types/Interfaces**: PascalCase (`Task`, `CreateTaskInput`)
- **Stores**: camelCase with "Store" suffix (`taskStore`, `themeStore`)

## Code Organization Rules

1. **One component per file** (except small related components)
2. **Barrel exports** for clean imports (`index.ts` in each directory)
3. **Co-locate related files** (component + styles + tests)
4. **Separate concerns**: UI components don't contain business logic
5. **Services are pure functions**: No side effects except DB/API calls
6. **Hooks for reusable logic**: Extract common patterns into custom hooks
