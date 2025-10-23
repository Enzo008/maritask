# Contributing to Maritask

Thank you for your interest in contributing to Maritask! This document provides guidelines and instructions for contributing to the project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Project Structure](#project-structure)

## 🤝 Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the project
- Show empathy towards other contributors

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git
- Expo CLI
- Android Studio or Xcode (for native development)

### Setup Development Environment

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/your-username/maritask.git
   cd maritask
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   ```

4. **Run on device/emulator**
   ```bash
   npm run android  # For Android
   npm run ios      # For iOS
   ```

## 🔄 Development Workflow

### Branch Strategy

We use **GitHub Flow**:

- `main` - Production-ready code
- `feature/*` - New features
- `fix/*` - Bug fixes
- `refactor/*` - Code refactoring
- `docs/*` - Documentation updates

### Creating a Feature Branch

```bash
git checkout main
git pull origin main
git checkout -b feature/your-feature-name
```

### Making Changes

1. Make your changes in the feature branch
2. Test thoroughly on both iOS and Android
3. Ensure code passes linting: `npm run lint`
4. Commit your changes following our [commit guidelines](#commit-guidelines)
5. Push to your fork
6. Create a Pull Request

## 📝 Coding Standards

### TypeScript

- Use TypeScript strict mode
- Avoid `any` types - use proper typing
- Define interfaces for all data structures
- Use type inference where appropriate

```typescript
// ✅ Good
interface Task {
  id: string;
  title: string;
  completed: boolean;
}

const createTask = (title: string): Task => {
  return { id: uuid(), title, completed: false };
};

// ❌ Bad
const createTask = (title: any): any => {
  return { id: uuid(), title, completed: false };
};
```

### React Components

- Use functional components with hooks
- Keep components small and focused
- Use meaningful component names (PascalCase)
- Extract reusable logic into custom hooks

```typescript
// ✅ Good
export const TaskItem: React.FC<TaskItemProps> = ({ task, onPress }) => {
  const { t } = useTranslation();
  
  return (
    <Card onPress={onPress}>
      <Text>{task.title}</Text>
    </Card>
  );
};

// ❌ Bad
export default function Component(props: any) {
  return <div>{props.data}</div>;
}
```

### File Naming

- Components: `PascalCase.tsx` (e.g., `TaskItem.tsx`)
- Utilities: `camelCase.ts` (e.g., `dateUtils.ts`)
- Types: `camelCase.ts` (e.g., `task.ts`)
- Constants: `camelCase.ts` (e.g., `colors.ts`)

### Code Organization

- One component per file
- Use barrel exports (`index.ts`) for clean imports
- Co-locate related files
- Separate concerns (UI vs business logic)

### Styling

- Use React Native Paper components when possible
- Follow Material Design 3.0 guidelines
- Use constants from `src/constants/` for colors, spacing, etc.
- Avoid inline styles for complex styling

```typescript
// ✅ Good
import { Colors, Spacing } from '@/constants';

const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    backgroundColor: Colors.background,
  },
});

// ❌ Bad
<View style={{ padding: 16, backgroundColor: '#fff' }}>
```

## 📦 Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

### Format

```
type(scope): brief description

[optional body]

[optional footer]
```

### Types

- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation changes
- `style` - Code style changes (formatting, etc.)
- `refactor` - Code refactoring
- `test` - Adding or updating tests
- `chore` - Maintenance tasks
- `perf` - Performance improvements

### Examples

```bash
feat(tasks): add task priority filtering
fix(calendar): resolve date selection bug
docs(readme): update installation instructions
refactor(database): optimize query performance
```

### Commit Message Rules

- Use present tense ("add feature" not "added feature")
- Use imperative mood ("move cursor to..." not "moves cursor to...")
- Keep first line under 72 characters
- Reference issues and PRs when applicable

## 🔍 Pull Request Process

### Before Submitting

1. ✅ Code passes all linting checks
2. ✅ All tests pass (when implemented)
3. ✅ Code is properly typed (no `any` types)
4. ✅ Changes are tested on both iOS and Android
5. ✅ Documentation is updated if needed
6. ✅ Commit messages follow guidelines

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tested on Android
- [ ] Tested on iOS
- [ ] Added/updated tests

## Screenshots (if applicable)
Add screenshots here

## Related Issues
Closes #123
```

### Review Process

1. At least one review required before merging
2. All comments must be resolved
3. CI checks must pass
4. Use "Squash and merge" for clean history

## 📁 Project Structure

```
src/
├── components/     # React components
├── services/       # Business logic
├── store/          # State management
├── types/          # TypeScript types
├── constants/      # Design system constants
├── hooks/          # Custom hooks
├── i18n/           # Internationalization
└── utils/          # Utility functions
```

### Adding New Features

1. **Components** - Add to `src/components/[feature]/`
2. **Services** - Add to `src/services/[feature]/`
3. **Types** - Add to `src/types/[feature].ts`
4. **Store** - Add to `src/store/[feature]Store.ts`
5. **Screens** - Add to `app/[feature]/`

## 🐛 Reporting Bugs

### Before Reporting

- Check if the bug has already been reported
- Verify it's reproducible on the latest version
- Collect relevant information (device, OS version, etc.)

### Bug Report Template

```markdown
**Description**
Clear description of the bug

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Environment**
- Device: [e.g., iPhone 12, Pixel 5]
- OS: [e.g., iOS 15, Android 12]
- App Version: [e.g., 1.0.0]

**Screenshots**
If applicable
```

## 💡 Feature Requests

We welcome feature requests! Please:

1. Check if the feature has already been requested
2. Provide a clear use case
3. Explain why it would benefit users
4. Consider implementation complexity

## 📞 Questions?

- Open a GitHub Discussion
- Check existing documentation
- Review closed issues for similar questions

---

Thank you for contributing to Maritask! 🎉
