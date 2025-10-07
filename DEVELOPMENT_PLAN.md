# Task Manager - Plan de Desarrollo

## 📋 Estado Actual del Proyecto

### ✅ Configuración Inicial Completada
- [x] Proyecto Expo creado con TypeScript
- [x] Dependencias instaladas (React Native Paper, Zustand, SQLite, etc.)
- [x] Absolute imports configurados (@/ aliases)
- [x] Metro config con aliases
- [x] TypeScript strict mode habilitado
- [x] App config con plugins necesarios

### 📦 Paquetes Clave Instalados
- **UI Framework**: React Native Paper 5.14.5
- **State Management**: Zustand 5.0.8
- **Database**: Expo SQLite 16.0.8
- **Forms**: React Hook Form 7.64.0 + Zod 3.25.76
- **Calendar**: React Native Calendars 1.1313.0
- **Animations**: React Native Reanimated 4.1.1
- **Storage**: React Native MMKV 3.3.3, Expo SecureStore
- **Notifications**: Expo Notifications 0.32.12
- **Date Utils**: date-fns 4.1.0

---

## 🏗️ FASE 1: FUNDACIÓN Y ARQUITECTURA BASE

### 1.1 Sistema de Diseño y Constantes
**Objetivo**: Establecer el design system completo antes de crear componentes

**Archivos a crear**:
- [ ] `src/constants/colors.ts` - Paleta de colores completa (light/dark)
- [ ] `src/constants/typography.ts` - Escala tipográfica Material Design
- [ ] `src/constants/spacing.ts` - Sistema de espaciado 8pt grid
- [ ] `src/constants/themes.ts` - Temas light/dark para React Native Paper
- [ ] `src/constants/dimensions.ts` - Dimensiones de componentes
- [ ] `src/constants/index.ts` - Barrel export

**Criterios de aceptación**:
- Colores definidos según reglas de UI (primary, secondary, semantic, task colors)
- Typography scale completo (display, headline, title, body, label)
- Spacing system con valores consistentes
- Temas configurados para React Native Paper

---

### 1.2 Sistema de Tipos TypeScript
**Objetivo**: Definir todos los tipos e interfaces antes de implementar lógica

**Archivos a crear**:
- [ ] `src/types/task.ts` - Task, CreateTaskInput, UpdateTaskInput, TaskFilters
- [ ] `src/types/category.ts` - Category, CreateCategoryInput
- [ ] `src/types/notification.ts` - Notification types
- [ ] `src/types/database.ts` - Database row types
- [ ] `src/types/navigation.ts` - Navigation param types
- [ ] `src/types/index.ts` - Barrel export

**Criterios de aceptación**:
- Todos los tipos estrictamente tipados (no `any`)
- Interfaces para CRUD operations
- Tipos para estados de UI (loading, error, success)

---

### 1.3 Configuración de Base de Datos
**Objetivo**: Implementar schema SQLite y sistema de migraciones

**Archivos a crear**:
- [ ] `src/services/database/schema.ts` - SQL schema definitions
- [ ] `src/services/database/migrations.ts` - Migration system
- [ ] `src/services/database/connection.ts` - Database connection singleton
- [ ] `src/services/database/index.ts` - Barrel export

**Criterios de aceptación**:
- Schema completo con tablas: tasks, categories, task_attachments, notifications, settings
- Foreign keys con CASCADE configurado
- Indexes en columnas frecuentemente consultadas
- Sistema de migraciones versionado
- Datos default (categorías predefinidas, settings)

---

### 1.4 Layout Principal y Navegación
**Objetivo**: Configurar estructura de navegación con Expo Router

**Archivos a modificar/crear**:
- [ ] `app/_layout.tsx` - Root layout con providers (Paper, Theme, Error Boundary)
- [ ] `app/(tabs)/_layout.tsx` - Tab navigator configuration
- [ ] `app/(tabs)/index.tsx` - Today's tasks screen (placeholder)
- [ ] `app/(tabs)/calendar.tsx` - Calendar screen (placeholder)
- [ ] `app/(tabs)/categories.tsx` - Categories screen (placeholder)
- [ ] `app/(tabs)/settings.tsx` - Settings screen (placeholder)

**Criterios de aceptación**:
- PaperProvider configurado con tema
- Tab navigation funcional con 4 tabs
- StatusBar configurado según tema
- Error boundary global implementado
- Splash screen configurado

---

## 🎨 FASE 2: COMPONENTES UI BASE

### 2.1 Componentes UI Fundamentales
**Objetivo**: Crear componentes reutilizables siguiendo design system

**Archivos a crear**:
- [ ] `src/components/ui/Button.tsx` - Button con variantes (filled, outlined, text)
- [ ] `src/components/ui/Input.tsx` - Text input con validación
- [ ] `src/components/ui/Card.tsx` - Card container
- [ ] `src/components/ui/LoadingSpinner.tsx` - Loading indicator
- [ ] `src/components/ui/EmptyState.tsx` - Empty state placeholder
- [ ] `src/components/ui/ErrorMessage.tsx` - Error display
- [ ] `src/components/ui/index.ts` - Barrel export

**Criterios de aceptación**:
- Componentes con TypeScript strict
- Props interfaces completas
- Accessibility props incluidos
- Estilos siguiendo design system
- Soporte light/dark mode

---

### 2.2 Componentes de Tareas
**Objetivo**: Componentes específicos para mostrar tareas

**Archivos a crear**:
- [ ] `src/components/tasks/TaskItem.tsx` - Item individual de tarea
- [ ] `src/components/tasks/TaskList.tsx` - Lista de tareas con FlatList
- [ ] `src/components/tasks/TaskCard.tsx` - Card expandido de tarea
- [ ] `src/components/tasks/PriorityBadge.tsx` - Badge de prioridad
- [ ] `src/components/tasks/StatusBadge.tsx` - Badge de estado
- [ ] `src/components/tasks/index.ts` - Barrel export

**Criterios de aceptación**:
- TaskItem con swipe actions (complete, delete)
- Performance optimizado (React.memo, useCallback)
- Animaciones suaves con Reanimated
- Touch targets mínimo 44pt

---

## 💾 FASE 3: CAPA DE DATOS Y ESTADO

### 3.1 Servicios de Base de Datos
**Objetivo**: Implementar CRUD operations para todas las entidades

**Archivos a crear**:
- [ ] `src/services/database/taskService.ts` - Task CRUD operations
- [ ] `src/services/database/categoryService.ts` - Category CRUD operations
- [ ] `src/services/database/notificationService.ts` - Notification operations
- [ ] `src/services/database/settingsService.ts` - Settings operations

**Criterios de aceptación**:
- Métodos async con try/catch
- Queries parametrizadas (prevención SQL injection)
- Validación de inputs con Zod
- Error handling robusto
- Transacciones para operaciones múltiples

---

### 3.2 Stores Zustand
**Objetivo**: Gestión de estado global con Zustand

**Archivos a crear**:
- [ ] `src/store/taskStore.ts` - Tasks state management
- [ ] `src/store/categoryStore.ts` - Categories state
- [ ] `src/store/settingsStore.ts` - App settings
- [ ] `src/store/themeStore.ts` - Theme management
- [ ] `src/store/index.ts` - Barrel export

**Criterios de aceptación**:
- Stores con TypeScript interfaces
- Persist middleware para settings/theme
- Selectors para prevenir re-renders
- Actions para todas las operaciones CRUD

---

### 3.3 Custom Hooks
**Objetivo**: Hooks reutilizables para lógica de negocio

**Archivos a crear**:
- [ ] `src/hooks/useTasks.ts` - Hook para operaciones de tareas
- [ ] `src/hooks/useCategories.ts` - Hook para categorías
- [ ] `src/hooks/useDatabase.ts` - Hook para conexión DB
- [ ] `src/hooks/useTheme.ts` - Hook para tema
- [ ] `src/hooks/useNotifications.ts` - Hook para notificaciones
- [ ] `src/hooks/index.ts` - Barrel export

**Criterios de aceptación**:
- Hooks con return types explícitos
- Loading y error states
- Cleanup en useEffect
- Memoización apropiada

---

## 📅 FASE 4: FUNCIONALIDADES PRINCIPALES

### 4.1 Pantalla Today (Tareas del Día)
**Objetivo**: Vista principal de tareas del día actual

**Archivos a crear/modificar**:
- [ ] `app/(tabs)/index.tsx` - Today screen implementation
- [ ] `src/components/tasks/TodayView.tsx` - Vista específica del día
- [ ] `src/utils/dateUtils.ts` - Utilidades de fecha

**Criterios de aceptación**:
- Lista de tareas filtradas por fecha actual
- Agrupación por prioridad/categoría
- Quick actions (complete, reschedule)
- Pull to refresh
- FAB para crear nueva tarea

---

### 4.2 Pantalla Calendar (Vistas de Calendario)
**Objetivo**: Múltiples vistas de calendario (día, semana, mes)

**Archivos a crear/modificar**:
- [ ] `app/(tabs)/calendar.tsx` - Calendar screen
- [ ] `src/components/calendar/CalendarView.tsx` - Wrapper principal
- [ ] `src/components/calendar/DayView.tsx` - Vista diaria
- [ ] `src/components/calendar/WeekView.tsx` - Vista semanal
- [ ] `src/components/calendar/MonthView.tsx` - Vista mensual
- [ ] `src/components/calendar/index.ts` - Barrel export

**Criterios de aceptación**:
- Integración con react-native-calendars
- Navegación entre vistas fluida
- Indicadores de tareas por día
- Gestos para cambiar fechas

---

### 4.3 CRUD de Tareas
**Objetivo**: Crear, editar y eliminar tareas

**Archivos a crear**:
- [ ] `app/task/create.tsx` - Create task screen
- [ ] `app/task/[id].tsx` - Task detail screen
- [ ] `app/task/edit/[id].tsx` - Edit task screen
- [ ] `src/components/forms/TaskForm.tsx` - Formulario de tarea
- [ ] `src/utils/validators.ts` - Validadores Zod

**Criterios de aceptación**:
- Formulario con React Hook Form + Zod
- Validación en tiempo real
- Date/time pickers
- Priority selector
- Category selector
- Subtasks support
- File attachments (imágenes)

---

### 4.4 Gestión de Categorías
**Objetivo**: CRUD de categorías personalizadas

**Archivos a crear/modificar**:
- [ ] `app/(tabs)/categories.tsx` - Categories list screen
- [ ] `app/category/create.tsx` - Create category
- [ ] `app/category/[id].tsx` - Category detail
- [ ] `src/components/forms/CategoryForm.tsx` - Category form
- [ ] `src/components/categories/CategoryItem.tsx` - Category list item

**Criterios de aceptación**:
- Lista de categorías con colores
- Crear/editar/eliminar categorías
- Color picker
- Icon selector
- Validación de nombre único

---

## 🔔 FASE 5: NOTIFICACIONES Y FEATURES AVANZADAS

### 5.1 Sistema de Notificaciones
**Objetivo**: Notificaciones locales para recordatorios

**Archivos a crear**:
- [ ] `src/services/notifications/notificationService.ts` - Notification logic
- [ ] `src/services/notifications/scheduler.ts` - Scheduling logic
- [ ] `src/services/notifications/index.ts` - Barrel export

**Criterios de aceptación**:
- Permisos de notificaciones
- Scheduling de notificaciones
- Tipos: due date, reminder, recurring
- Configuración por tarea
- Quiet hours support

---

### 5.2 Búsqueda y Filtros
**Objetivo**: Búsqueda full-text y filtros avanzados

**Archivos a crear**:
- [ ] `app/(modals)/search.tsx` - Search modal
- [ ] `app/(modals)/filters.tsx` - Filters modal
- [ ] `src/components/search/SearchBar.tsx` - Search input
- [ ] `src/components/filters/FilterPanel.tsx` - Filter UI

**Criterios de aceptación**:
- Búsqueda en títulos y descripciones
- Filtros por: fecha, categoría, prioridad, estado
- Sorting options
- Resultados en tiempo real

---

### 5.3 Tareas Recurrentes
**Objetivo**: Soporte para tareas que se repiten

**Archivos a modificar**:
- [ ] `src/types/task.ts` - Agregar recurrence types
- [ ] `src/services/database/taskService.ts` - Recurrence logic
- [ ] `src/components/forms/RecurrenceSelector.tsx` - UI para recurrencia

**Criterios de aceptación**:
- Patrones: diario, semanal, mensual, custom
- Generación automática de instancias
- Edición de serie vs instancia individual

---

## ⚙️ FASE 6: CONFIGURACIÓN Y PULIDO

### 6.1 Pantalla de Settings
**Objetivo**: Configuración de la app

**Archivos a crear/modificar**:
- [ ] `app/(tabs)/settings.tsx` - Settings screen
- [ ] `src/components/settings/SettingsSection.tsx` - Settings section
- [ ] `src/components/settings/ThemeSelector.tsx` - Theme picker

**Criterios de aceptación**:
- Theme mode (light/dark/system)
- Default reminder time
- Notification settings
- First day of week
- Date/time format
- Export/Import data

---

### 6.2 Utilidades y Helpers
**Objetivo**: Funciones auxiliares reutilizables

**Archivos a crear**:
- [ ] `src/utils/dateUtils.ts` - Date manipulation
- [ ] `src/utils/formatters.ts` - Data formatting
- [ ] `src/utils/validators.ts` - Zod schemas
- [ ] `src/utils/constants.ts` - App constants
- [ ] `src/utils/index.ts` - Barrel export

---

### 6.3 Testing
**Objetivo**: Tests unitarios y de integración

**Archivos a crear**:
- [ ] `__tests__/components/TaskItem.test.tsx`
- [ ] `__tests__/hooks/useTasks.test.ts`
- [ ] `__tests__/services/taskService.test.ts`
- [ ] `__tests__/utils/dateUtils.test.ts`

---

## 🚀 METODOLOGÍA DE TRABAJO

### Flujo de Desarrollo por Fase
1. **Revisión de Fase**: Confirmar objetivos y archivos a crear
2. **Implementación Incremental**: Crear archivos uno por uno
3. **Validación**: Verificar que compile sin errores
4. **Testing Manual**: Probar funcionalidad en Expo Go
5. **Checkpoint**: Confirmar completitud antes de siguiente fase

### Principios a Seguir
- ✅ **TypeScript Strict**: No usar `any`, tipar todo explícitamente
- ✅ **Imports Absolutos**: Usar alias `@/` siempre
- ✅ **Componentes Pequeños**: Single responsibility principle
- ✅ **Performance First**: Memo, useCallback, useMemo cuando sea necesario
- ✅ **Accessibility**: Props de accesibilidad en todos los componentes
- ✅ **Error Handling**: Try/catch en todas las operaciones async
- ✅ **Comentarios en Inglés**: Código y comentarios en inglés

---

## 📊 PROGRESO ACTUAL

### ✅ Completado
- Configuración inicial del proyecto
- Dependencias instaladas
- Absolute imports configurados

### 🔄 En Progreso
- **FASE 1.1**: Sistema de Diseño y Constantes (SIGUIENTE)

### ⏳ Pendiente
- Fases 1.2 - 6.3

---

## 🎯 PRÓXIMOS PASOS INMEDIATOS

1. **Crear estructura de carpetas `src/`**
2. **Implementar FASE 1.1**: Sistema de constantes (colors, typography, spacing, themes)
3. **Implementar FASE 1.2**: Sistema de tipos TypeScript
4. **Implementar FASE 1.3**: Base de datos SQLite
5. **Implementar FASE 1.4**: Layout y navegación principal

---

## 📝 NOTAS

- Este plan es iterativo y puede ajustarse según necesidades
- Cada fase debe completarse antes de avanzar a la siguiente
- Priorizar funcionalidad core antes que features avanzadas
- Mantener este documento actualizado con el progreso

---

**Última actualización**: 2025-10-07
**Versión del plan**: 1.0.0
