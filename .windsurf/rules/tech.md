---
trigger: always_on
---

# Technology Stack

## Core Framework

- **React Native**: 0.81.4
- **React**: 19.1.0
- **Expo**: ~54.0.12
- **Expo Router**: ~6.0.10 (file-based routing)
- **TypeScript**: ~5.9.2 (strict mode enabled)

## UI & Styling

- **React Native Paper**: 5.14.5 (Material Design 3.0 components)
- **React Native Reanimated**: ~4.1.1 (animations)
- **React Native Gesture Handler**: ~2.28.0 (swipe actions, gestures)
- **Expo Symbols**: ~1.0.7 (SF Symbols for iOS)
- **@expo/vector-icons**: ^15.0.2 (Material Community Icons)

## State Management

- **Zustand**: 5.0.8 (global state)
- **React Hook Form**: 7.64.0 (form management)
- **Zod**: 3.25.76 (schema validation)

## Data & Storage

- **Expo SQLite**: ~16.0.8 (local database)
- **AsyncStorage**: 2.2.0 (key-value storage for settings/theme)
- **Expo SecureStore**: ~15.0.7 (sensitive data)

## Calendar & Dates

- **React Native Calendars**: 1.1313.0 (calendar UI)
- **date-fns**: 4.1.0 (date manipulation)

## Notifications

- **Expo Notifications**: ~0.32.12 (local push notifications)
- **Expo Task Manager**: ~14.0.7 (background tasks)

## Development Tools

- **ESLint**: 9.37.0 (linting)
- **Prettier**: 3.6.2 (code formatting)
- **Husky**: 9.1.7 (git hooks)
- **lint-staged**: 16.2.3 (pre-commit checks)

## Common Commands

### Development
```bash
# Start development server
npm start

# Run on specific platform
npm run android
npm run ios
npm run web

# Lint code
npm run lint
```

### Building
```bash
# Development build
eas build --platform all --profile development

# Preview build
eas build --platform all --profile preview

# Production build
eas build --platform all --profile production
```

### Testing
```bash
# Run tests (when implemented)
npm test

# Type checking
npx tsc --noEmit
```

### Database
- Database file: SQLite (local)
- Schema migrations: Version-controlled in `src/services/database/migrations.ts`
- Connection: Singleton pattern in `src/services/database/connection.ts`

## Build Configuration

- **Metro Bundler**: Custom config with absolute import aliases
- **EAS Build**: Configured for iOS and Android builds
- **TypeScript**: Strict mode with path aliases (@/ for src/)
