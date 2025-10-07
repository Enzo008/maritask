---
trigger: always_on
---

# Product Rules - Task Manager App

## Product Vision
Una aplicación de gestión de tareas que compite con Todoist, Things 3 y Microsoft To-Do, enfocada en productividad personal y profesional.

## Core Features Specification

### 1. Task Management
- **CRUD Operations**: Create, Read, Update, Delete tasks
- **Task Properties**:
  - Title (required, max 255 chars)
  - Description (optional, rich text support)
  - Due date/time with timezone support
  - Priority levels: Low (1), Medium (2), High (3), Critical (4)
  - Status: Todo, In Progress, Completed, Archived
  - Categories/Tags with color coding
  - Subtasks support (max 3 levels deep)
  - File attachments (images, PDFs)
  - Recurring tasks (daily, weekly, monthly, custom)

### 2. Calendar Views
- **Daily View**: Lista cronológica con timeline
- **Weekly View**: Grid de 7 días con tasks por día
- **Monthly View**: Calendario tradicional con indicadores
- **Agenda View**: Lista continua de próximas tareas
- Navigation entre fechas fluida con gestos
- Today/This Week/This Month quick filters

### 3. Categories & Organization
- **Default Categories**: Work, Personal, Shopping, Health, Finance
- **Custom Categories**: User-created with icons and colors
- **Smart Lists**: 
  - Today (due today)
  - Upcoming (next 7 days)
  - Overdue (past due)
  - Completed (last 30 days)
  - High Priority
  - No Due Date

### 4. Notifications System
- **Types**: Reminders, Due date alerts, Recurring task notifications
- **Timing**: At due time, 15min before, 1 hour before, 1 day before
- **Customization**: Per-task notification preferences
- **Quiet Hours**: Do not disturb settings
- **Delivery**: Local notifications, no push server needed

### 5. User Experience Features
- **Search**: Full-text search across titles and descriptions
- **Filters**: By date, category, priority, status
- **Sorting**: By due date, priority, creation date, alphabetical
- **Themes**: Light mode, Dark mode, System preference
- **Quick Actions**: Swipe to complete, delete, reschedule
- **Keyboard Shortcuts**: For external keyboard users
- **Voice Input**: Speech-to-text for quick task creation

### 6. Data & Sync
- **Local Storage**: SQLite database with offline-first approach
- **Backup**: Local backup to device storage
- **Export**: CSV, JSON format exports
- **Import**: From other task managers (basic CSV import)
- **No Cloud Sync**: Version 1.0 is offline-only

## User Personas

### Primary User: Professional Knowledge Worker
- Age: 25-45
- Uses multiple devices but primarily mobile
- Needs organization for work and personal tasks
- Values speed and efficiency over complex features
- Wants reliable offline functionality

### Secondary User: Student
- Age: 18-30
- Heavy mobile usage
- Needs assignment tracking and deadline management
- Limited budget (prefers free/cheap solutions)
- Social features less important

## Success Metrics
- **Engagement**: Daily active users > 70% of monthly users
- **Retention**: 30-day retention > 40%
- **Performance**: App launch time < 2 seconds
- **Crashes**: Crash rate < 0.1%
- **Reviews**: App Store rating > 4.2/5

## Platform Requirements
- **iOS**: iOS 13+ (covers 95%+ of active devices)
- **Android**: API Level 23+ (Android 6.0+)
- **Web**: Safari, Chrome, Firefox (responsive design)
- **Tablets**: iPad and Android tablets optimized layouts

## Accessibility Requirements
- **VoiceOver/TalkBack**: Full screen reader support
- **Font Scaling**: Support system font size preferences
- **Color Contrast**: WCAG AA compliance
- **Motor Accessibility**: Large touch targets (44px minimum)
- **Reduced Motion**: Respect system motion preferences

## Localization
- **Phase 1**: English, Spanish
- **Phase 2**: French, German, Portuguese, Italian
- **RTL Support**: Not required for Phase 1
- **Date/Time**: Respect system locale settings