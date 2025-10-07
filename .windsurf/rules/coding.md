---
trigger: always_on
---

# Coding Standards - Task Manager App

## TypeScript Configuration

### Strict Mode Settings
```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true
  }
}
```

### Type Definitions
```typescript
// Always define explicit interfaces
interface TaskProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

// Use utility types for variations
type CreateTaskInput = Omit<Task, 'id' | 'createdAt' | 'updatedAt'>;
type UpdateTaskInput = Partial<Pick<Task, 'title' | 'description' | 'dueDate' | 'priority'>>;

// Generic constraints
interface Repository<T extends { id: string }> {
  create(item: Omit<T, 'id'>): Promise<T>;
  update(id: string, updates: Partial<T>): Promise<T>;
  delete(id: string): Promise<void>;
  getById(id: string): Promise<T | null>;
}
```

## Code Organization Patterns

### Component Structure
```typescript
// Component file template
import React, { memo, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { styles } from './TaskItem.styles';
import type { Task } from '@/types';

// Props interface always at top
interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  testID?: string;
}

// Main component with memo for performance
export const TaskItem = memo<TaskItemProps>(({ 
  task, 
  onToggle, 
  onEdit, 
  onDelete,
  testID 
}) => {
  // Callbacks with useCallback for performance
  const handleToggle = useCallback(() => {
    onToggle(task.id);
  }, [task.id, onToggle]);

  const handleEdit = useCallback(() => {
    onEdit?.(task.id);
  }, [task.id, onEdit]);

  // Early returns for conditionals
  if (!task) {
    return null;
  }

  // JSX with clear structure
  return (
    <Pressable
      style={styles.container}
      onPress={handleToggle}
      testID={testID}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: task.completed }}
    >
      <View style={styles.content}>
        <Text style={styles.title}>{task.title}</Text>
        {task.description && (
          <Text style={styles.description}>{task.description}</Text>
        )}
      </View>
      
      {/* Action buttons */}
      {onEdit && (
        <Pressable style={styles.editButton} onPress={handleEdit}>
          <Text>Edit</Text>
        </Pressable>
      )}
    </Pressable>
  );
});

TaskItem.displayName = 'TaskItem';

export default TaskItem;
```

### Hook Patterns
```typescript
// Custom hook template
import { useState, useCallback, useEffect } from 'react';
import { TaskService } from '@/services/database';
import type { Task, CreateTaskInput, UpdateTaskInput } from '@/types';

interface UseTasksReturn {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  createTask: (input: CreateTaskInput) => Promise<void>;
  updateTask: (id: string, updates: UpdateTaskInput) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
}

export const useTasks = (): UseTasksReturn => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTask = useCallback(async (input: CreateTaskInput) => {
    try {
      setLoading(true);
      setError(null);
      
      const newTask = await TaskService.create(input);
      setTasks(prev => [...prev, newTask]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // More methods...

  return {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
  };
};
```

### Service Layer Pattern
```typescript
// Service class template
import { DatabaseConnection } from './connection';
import { validateTaskInput } from '@/utils/validators';
import type { Task, CreateTaskInput, UpdateTaskInput } from '@/types';

export class TaskService {
  private static async getDb() {
    return DatabaseConnection.getInstance();
  }

  static async create(input: CreateTaskInput): Promise<Task> {
    // Always validate input
    const validatedInput = validateTaskInput(input);
    
    try {
      const db = await this.getDb();
      const id = generateId();
      
      const result = await db.runAsync(
        'INSERT INTO tasks (id, title, description, due_date, priority, category_id) VALUES (?, ?, ?, ?, ?, ?)',
        [id, validatedInput.title, validatedInput.description, validatedInput.dueDate, validatedInput.priority, validatedInput.categoryId]
      );

      if (result.changes === 0) {
        throw new Error('Failed to create task');
      }

      return this.getById(id);
    } catch (error) {
      console.error('TaskService.create error:', error);
      throw new Error('Failed to create task');
    }
  }

  static async getAll(filters?: TaskFilters): Promise<Task[]> {
    try {
      const db = await this.getDb();
      
      // Build query dynamically
      let query = 'SELECT * FROM tasks WHERE status != "archived"';
      const params: any[] = [];

      if (filters?.categoryId) {
        query += ' AND category_id = ?';
        params.push(filters.categoryId);
      }

      if (filters?.status) {
        query += ' AND status = ?';
        params.push(filters.status);
      }

      query += ' ORDER BY priority DESC, due_date ASC';

      const result = await db.getAllAsync(query, params);
      return result.map(this.mapRowToTask);
    } catch (error) {
      console.error('TaskService.getAll error:', error);
      throw new Error('Failed to fetch tasks');
    }
  }

  private static mapRowToTask(row: any): Task {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      dueDate: row.due_date,
      priority: row.priority,
      status: row.status,
      categoryId: row.category_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
```

## Error Handling Standards

### Error Boundaries
```typescript
// Global error boundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    // Log to crash reporting service
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Something went wrong</Text>
          <Button title="Retry" onPress={() => this.setState({ hasError: false, error: null })} />
        </View>
      );
    }

    return this.props.children;
  }
}
```

### Async Error Handling
```typescript
// Always use try/catch with async operations
const handleCreateTask = async (taskData: CreateTaskInput) => {
  try {
    setLoading(true);
    await createTask(taskData);
    showSuccessMessage('Task created successfully');
    navigation.goBack();
  } catch (error) {
    console.error('Create task error:', error);
    showErrorMessage(error instanceof Error ? error.message : 'Failed to create task');
  } finally {
    setLoading(false);
  }
};
```

## Performance Guidelines

### React Performance
```typescript
// Use memo for expensive components
const ExpensiveTaskList = memo(({ tasks, onTaskToggle }) => {
  return (
    <FlatList
      data={tasks}
      renderItem={({ item }) => (
        <TaskItem task={item} onToggle={onTaskToggle} />
      )}
      keyExtractor={item => item.id}
      getItemLayout={(data, index) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
      })}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      windowSize={10}
    />
  );
});

// Use useCallback for event handlers
const TaskScreen = () => {
  const handleTaskToggle = useCallback((taskId: string) => {
    // Handler implementation
  }, []);

  const handleTaskEdit = useCallback((taskId: string) => {
    navigation.navigate('EditTask', { taskId });
  }, [navigation]);
};
```

### State Management Performance
```typescript
// Zustand store with selectors
interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  addTask: (task: CreateTaskInput) => Promise<void>;
  updateTask: (id: string, updates: UpdateTaskInput) => Promise<void>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,

  addTask: async (taskInput) => {
    try {
      set({ loading: true, error: null });
      const newTask = await TaskService.create(taskInput);
      set(state => ({
        tasks: [...state.tasks, newTask],
        loading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create task',
        loading: false 
      });
    }
  }
}));

// Use selectors to prevent unnecessary re-renders
const TaskList = () => {
  const tasks = useTaskStore(state => state.tasks);
  const loading = useTaskStore(state => state.loading);
  // Component only re-renders when tasks or loading changes
};
```

## Testing Patterns

### Component Testing
```typescript
// TaskItem.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TaskItem } from './TaskItem';
import { mockTask } from '@/test/mocks';

describe('TaskItem', () => {
  const defaultProps = {
    task: mockTask,
    onToggle: jest.fn(),
    onEdit: jest.fn(),
    onDelete: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders task title and description', () => {
    const { getByText } = render(<TaskItem {...defaultProps} />);
    
    expect(getByText(mockTask.title)).toBeTruthy();
    expect(getByText(mockTask.description)).toBeTruthy();
  });

  it('calls onToggle when pressed', () => {
    const { getByRole } = render(<TaskItem {...defaultProps} />);
    
    fireEvent.press(getByRole('checkbox'));
    expect(defaultProps.onToggle).toHaveBeenCalledWith(mockTask.id);
  });
});
```

### Hook Testing
```typescript
// useTasks.test.ts
import { renderHook, act } from '@testing-library/react-hooks';
import { useTasks } from './useTasks';
import { TaskService } from '@/services/database';

jest.mock('@/services/database');
const mockTaskService = TaskService as jest.Mocked<typeof TaskService>;

describe('useTasks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates task successfully', async () => {
    const mockTask = { id: '1', title: 'Test Task' };
    mockTaskService.create.mockResolvedValue(mockTask);

    const { result } = renderHook(() => useTasks());

    await act(async () => {
      await result.current.createTask({ title: 'Test Task' });
    });

    expect(result.current.tasks).toContain(mockTask);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
  });
});
```