---
trigger: always_on
---

# Tech Stack Rules - Task Manager App

## Core Framework & Runtime
- **React Native**: 0.74.x (latest stable)
- **Expo SDK**: 52.x (latest)
- **TypeScript**: 5.x with strict mode enabled
- **Node.js**: 18.x LTS minimum

## Navigation
- **Expo Router**: 4.x (file-based routing)
- **React Navigation**: 7.x (underlying navigation)
- Configuration: app/_layout.tsx as root layout

## State Management
- **Primary**: Zustand 4.x (lightweight, TypeScript-first)
- **Local State**: React useState/useReducer for component state
- **Server State**: TanStack Query 5.x (if future API integration)
- **Persisted State**: Zustand persist middleware with MMKV

## Database & Storage
- **Primary DB**: Expo SQLite (expo-sqlite) for relational data
- **Secure Storage**: Expo SecureStore for sensitive data
- **Key-Value**: MMKV for high-performance simple data
- **File Storage**: Expo FileSystem for attachments

## UI Framework & Styling
- **UI Library**: React Native Paper 5.x (Material Design)
- **Icons**: @expo/vector-icons + React Native Paper icons
- **Styling**: StyleSheet.create() + React Native Paper theming
- **Fonts**: System fonts + optional Google Fonts via Expo Fonts
- **Theme**: Light/Dark mode with React Native Paper Provider

## Date & Time Management
- **Primary**: date-fns 2.x (tree-shakeable, immutable)
- **Timezone**: Expo Localization for device timezone
- **Formatting**: date-fns format functions
- **Locale**: Expo Localization for i18n

## Animations & Gestures
- **Animations**: React Native Reanimated 3.x (worklets, 60fps)
- **Gestures**: React Native Gesture Handler 2.x
- **Layout Animations**: React Native Reanimated LayoutAnimation
- **Micro-interactions**: Reanimated withSpring, withTiming

## Forms & Validation
- **Forms**: React Hook Form 7.x (performance-focused)
- **Validation**: Zod 3.x (TypeScript-first validation)
- **Integration**: @hookform/resolvers/zod for seamless integration

## Notifications
- **Local Notifications**: Expo Notifications
- **Scheduling**: expo-task-manager for background tasks
- **Permissions**: Expo Notifications permission handling

## Development Tools
- **Package Manager**: npm (consistent with Expo defaults)
- **Bundler**: Metro (default with Expo)
- **Build System**: EAS Build (cloud builds)
- **OTA Updates**: Expo Updates

## Code Quality & Testing
- **Linting**: ESLint + Expo ESLint config
- **Formatting**: Prettier with React Native config
- **Type Checking**: TypeScript compiler
- **Unit Testing**: Jest + React Native Testing Library
- **E2E Testing**: Detox (iOS/Android) + Maestro (backup)
- **Git Hooks**: Husky + lint-staged

## Platform Specific Packages

### iOS & Android
```typescript
// Required core packages
"expo": "~52.0.0",
"expo-router": "~4.0.0",
"react-native": "0.74.x",
"react-native-paper": "^5.12.0",
"react-native-vector-icons": "^10.0.0",

// State & Data
"zustand": "^4.5.0",
"expo-sqlite": "~14.0.0",
"expo-secure-store": "~13.0.0",
"react-native-mmkv": "^2.12.0",

// Forms & Validation
"react-hook-form": "^7.48.0",
"@hookform/resolvers": "^3.3.0",
"zod": "^3.22.0",

// Date & Utils
"date-fns": "^2.30.0",
"expo-localization": "~15.0.0",

// Animations & Gestures
"react-native-reanimated": "~3.10.0",
"react-native-gesture-handler": "~2.16.0",

// Notifications
"expo-notifications": "~0.28.0",
"expo-task-manager": "~11.8.0",

// Calendar Components
"react-native-calendars": "^1.1305.0",

// Development
"@types/react": "~18.2.0",
"typescript": "~5.3.0",
"eslint": "^8.57.0",
"prettier": "^3.2.0"
```

## Architecture Pattern
- **Pattern**: Clean Architecture with Feature Slices
- **Data Flow**: Unidirectional (UI -> Store -> Service -> DB)
- **Error Boundary**: Global error boundary in app/_layout.tsx
- **Offline Support**: Service layer handles offline states

## Environment Configuration
```typescript
// app.config.ts
export default {
  expo: {
    name: "TaskManager",
    slug: "taskmanager",
    version: "1.0.0",
    platforms: ["ios", "android"],
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    userInterfaceStyle: "automatic", // Supports light/dark
    splash: {
      image: "./assets/images/splash.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff"
    },
    plugins: [
      "expo-router",
      "expo-sqlite",
      "expo-secure-store",
      [
        "expo-notifications",
        {
          icon: "./assets/images/notification-icon.png",
          color: "#ffffff"
        }
      ]
    ],
    scheme: "taskmanager"
  }
};
```

## Database Schema Principles
- **Normalization**: 3NF for data integrity
- **Indexing**: Proper indexes on query columns
- **Migrations**: Version-controlled schema changes
- **Relationships**: Foreign keys with proper constraints
- **Backup**: Regular SQLite file backups

## Performance Requirements
- **App Launch**: < 3 seconds cold start
- **Navigation**: < 150ms transition times
- **Database Queries**: < 100ms for simple queries
- **Memory Usage**: < 200MB for typical usage
- **Bundle Size**: < 50MB production build

## Security Standards
- **Data Encryption**: SQLite encryption for sensitive data
- **Secure Storage**: Use SecureStore for user preferences
- **Input Sanitization**: Validate all user inputs with Zod
- **SQL Injection**: Use parameterized queries only
- **File Access**: Validate file paths and permissions

## Deployment Configuration
```typescript
// eas.json
{
  "cli": {
    "version": ">= 7.8.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "channel": "production"
    }
  }
}
```

## Development Workflow
1. **Feature Branch**: Create feature/task-management
2. **Development**: Use Expo Go for rapid iteration  
3. **Testing**: Jest unit tests + Detox E2E
4. **Preview**: EAS Build preview for stakeholder review
5. **Production**: EAS Build + Submit to stores

## Monitoring & Analytics
- **Crash Reporting**: Expo built-in crash reporting
- **Performance**: React Native Performance monitor
- **User Analytics**: Privacy-focused, minimal data collection
- **Error Tracking**: Custom error boundary with local logging