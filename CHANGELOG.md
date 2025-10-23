# Changelog

All notable changes to Maritask will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-01-22

### 🎉 Initial Release

#### Added
- **Task Management**
  - Create, edit, delete, and complete tasks
  - Task titles, descriptions, and notes
  - Due dates and times
  - Priority levels (Low, Medium, High, Urgent)
  - Task status tracking (Todo, In Progress, Completed, Archived)
  - Subtask support for breaking down complex tasks

- **Categories**
  - Create custom categories with colors and icons
  - 5 default categories (Work, Personal, Shopping, Health, Finance)
  - Organize tasks by category
  - Category management (create, edit, delete)

- **Calendar Views**
  - Day view for focused daily planning
  - Week view for weekly overview
  - Month view for long-term planning
  - Visual task indicators on calendar

- **Smart Lists**
  - Today - Tasks due today
  - Upcoming - Tasks due in the next 7 days
  - Overdue - Past due tasks
  - High Priority - Urgent and high priority tasks
  - All Tasks - Complete task list

- **Search & Filters**
  - Full-text search across task titles and descriptions
  - Filter by status (Todo, In Progress, Completed)
  - Filter by priority level
  - Filter by category
  - Filter by date range

- **Notifications**
  - Local push notifications
  - Automatic reminders (5min and 3min before due time)
  - Notification scheduling and management
  - Quiet hours support

- **User Interface**
  - Material Design 3.0 interface
  - Dark mode support (system-aware)
  - Smooth animations and transitions
  - Swipe gestures for quick actions
  - Bottom tab navigation
  - Responsive design for phones and tablets

- **Internationalization**
  - English (en) support
  - Spanish (es) support
  - System language detection
  - Manual language switching

- **Data & Storage**
  - SQLite local database
  - Offline-first architecture
  - Data persistence
  - Secure storage for sensitive data
  - Database migrations system

- **Settings**
  - Theme selection (Light, Dark, System)
  - Language selection
  - Notification preferences
  - Default reminder time
  - Quiet hours configuration
  - Date and time format preferences

#### Technical
- React Native 0.81.4
- Expo SDK 54
- TypeScript strict mode
- Zustand state management
- React Hook Form for forms
- Zod schema validation
- SQLite database with migrations
- i18next for internationalization
- React Native Paper for UI components
- Expo Router for navigation

#### Known Issues
- None reported

---

## Version History

- **1.0.0** - Initial release (2025-01-22)

---

## Upcoming Features

### Planned for v1.1.0
- [ ] Task attachments (photos, documents)
- [ ] Task sharing and collaboration
- [ ] Cloud sync and backup
- [ ] Task templates
- [ ] Productivity statistics and insights
- [ ] Widget support for home screen
- [ ] Voice input for task creation
- [ ] Task tags and labels
- [ ] Custom recurring patterns
- [ ] Task dependencies

### Under Consideration
- [ ] Integration with calendar apps
- [ ] Email to task conversion
- [ ] Pomodoro timer integration
- [ ] Task import/export (CSV, JSON)
- [ ] Biometric authentication
- [ ] Multiple task lists/projects
- [ ] Task comments and notes
- [ ] Location-based reminders
- [ ] Wear OS / Apple Watch support

---

**Note:** This changelog is maintained manually. For detailed commit history, see the Git log.
