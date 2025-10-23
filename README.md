# Maritask 📋

> A modern, intuitive task management application built with React Native and Expo

Maritask is a mobile-first task management app designed to help you organize your daily tasks, manage priorities, and stay productive. Built with React Native, Expo, and TypeScript, it offers a clean, Material Design 3.0 interface with powerful features for personal task management.

## ✨ Features

### Core Functionality
- **Task Management** - Create, edit, complete, and delete tasks with rich metadata
- **Smart Organization** - Organize tasks by categories with custom colors and icons
- **Calendar Views** - Visualize your tasks in day, week, and month views
- **Priority System** - Set task priorities (Low, Medium, High, Urgent)
- **Due Dates & Times** - Schedule tasks with specific dates and times
- **Task Status** - Track progress with multiple status states (Todo, In Progress, Completed, Archived)

### Advanced Features
- **Smart Lists** - Pre-built filtered views (Today, Upcoming, Overdue, High Priority)
- **Search & Filters** - Full-text search and advanced filtering capabilities
- **Local Notifications** - Automatic reminders (5min and 3min before due time)
- **Recurring Tasks** - Support for repeating tasks with flexible patterns
- **Subtasks** - Break down complex tasks into manageable subtasks
- **Dark Mode** - System-aware theme switching with manual override

### User Experience
- **Offline-First** - All data stored locally in SQLite, no internet required
- **Multi-language** - Support for English and Spanish
- **Material Design 3.0** - Clean, modern interface following Google's design principles
- **Smooth Animations** - Powered by React Native Reanimated
- **Gesture Support** - Swipe actions for quick task management

## 🚀 Tech Stack

### Core Framework
- **React Native** 0.81.4
- **React** 19.1.0
- **Expo** ~54.0.12
- **Expo Router** ~6.0.10 (file-based routing)
- **TypeScript** ~5.9.2 (strict mode)

### UI & Styling
- **React Native Paper** 5.14.5 (Material Design 3.0)
- **React Native Reanimated** ~4.1.1
- **React Native Gesture Handler** ~2.28.0
- **Expo Symbols** ~1.0.7 (SF Symbols for iOS)

### State & Data
- **Zustand** 5.0.8 (global state management)
- **Expo SQLite** ~16.0.8 (local database)
- **AsyncStorage** 2.2.0 (settings/theme persistence)
- **Expo SecureStore** ~15.0.7 (sensitive data)

### Forms & Validation
- **React Hook Form** 7.64.0
- **Zod** 3.25.76

### Internationalization
- **i18next** 25.6.0
- **react-i18next** 16.0.0
- **expo-localization** ~17.0.7

### Calendar & Dates
- **React Native Calendars** 1.1313.0
- **date-fns** 4.1.0

### Notifications
- **Expo Notifications** ~0.32.12
- **Expo Task Manager** ~14.0.7

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- EAS CLI (`npm install -g eas-cli`) for building
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd maritask
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on your device**
   - Scan the QR code with Expo Go (Android) or Camera app (iOS)
   - Or press `a` for Android emulator, `i` for iOS simulator

## 🏗️ Building

### Development Build
```bash
eas build --platform all --profile development
```

### Preview Build (Internal Testing)
```bash
eas build --platform android --profile preview
eas build --platform ios --profile preview
```

### Production Build
```bash
eas build --platform all --profile production
```

## 📱 Project Structure

```
maritask/
├── app/                          # Expo Router screens (file-based routing)
│   ├── (tabs)/                   # Tab navigation group
│   │   ├── index.tsx             # Today screen (home)
│   │   ├── calendar.tsx          # Calendar views
│   │   ├── categories.tsx        # Category management
│   │   └── settings.tsx          # App settings
│   ├── task/                     # Task-related screens
│   │   ├── create.tsx            # Create new task
│   │   └── edit/[id].tsx         # Edit task
│   └── category/                 # Category screens
│
├── src/                          # Source code
│   ├── components/               # React components
│   │   ├── ui/                   # Base UI components
│   │   ├── tasks/                # Task-specific components
│   │   ├── calendar/             # Calendar components
│   │   └── categories/           # Category components
│   │
│   ├── services/                 # Business logic
│   │   ├── database/             # SQLite operations
│   │   ├── notifications/        # Notification services
│   │   └── storage/              # AsyncStorage wrappers
│   │
│   ├── store/                    # Zustand state management
│   │   ├── taskStore.ts          # Task state & actions
│   │   ├── categoryStore.ts      # Category state
│   │   └── themeStore.ts         # Theme state
│   │
│   ├── i18n/                     # Internationalization
│   │   ├── locales/              # Translation files
│   │   └── index.ts              # i18n configuration
│   │
│   ├── types/                    # TypeScript definitions
│   ├── constants/                # Design system constants
│   ├── hooks/                    # Custom React hooks
│   └── utils/                    # Utility functions
│
├── assets/                       # Static assets
│   └── images/                   # App icons and images
│
└── .kiro/                        # Kiro AI configuration
```

## 🎨 Design System

### Color Palette
- **Primary:** Blue (#2196F3)
- **Light:** #E3F2FD
- **Background:** #E6F4FE
- **Success:** Green (#4CAF50)
- **Warning:** Orange (#FF9800)
- **Error:** Red (#F44336)

### Typography
- System fonts with fallbacks
- 8pt grid spacing system
- Material Design 3.0 elevation and shadows

## 🧪 Development

### Available Scripts

```bash
# Start development server
npm start

# Run on specific platform
npm run android
npm run ios
npm run web

# Lint code
npm run lint

# Type checking
npx tsc --noEmit
```

### Code Quality
- **ESLint** for code linting
- **Prettier** for code formatting
- **Husky** for git hooks
- **lint-staged** for pre-commit checks
- **TypeScript strict mode** enabled

## 🗄️ Database

- **Engine:** SQLite (local)
- **Schema:** Version-controlled migrations
- **Connection:** Singleton pattern
- **File:** `maritask.db`

### Database Schema
- **tasks** - Main task data
- **categories** - Task categories
- **notifications** - Scheduled notifications
- **settings** - App settings
- **migration_history** - Schema version tracking

## 🌍 Internationalization

Currently supported languages:
- 🇺🇸 English (en)
- 🇪🇸 Spanish (es)

To add a new language:
1. Create a new locale file in `src/i18n/locales/[lang]/common.json`
2. Add translations following the existing structure
3. Import and register in `src/i18n/index.ts`

## 📄 License

This project is private and proprietary.

## 👨‍💻 Author

Built with ❤️ using React Native and Expo

## 🙏 Acknowledgments

- [Expo](https://expo.dev) - The framework that makes React Native development a joy
- [React Native Paper](https://reactnativepaper.com) - Beautiful Material Design components
- [Zustand](https://github.com/pmndrs/zustand) - Simple and powerful state management
- [date-fns](https://date-fns.org) - Modern JavaScript date utility library

---

**Note:** This is a mobile-first application optimized for iOS 13+ and Android 6.0+ (API 23+)
