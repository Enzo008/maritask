---
trigger: always_on
---

# Global Rules - Task Manager React Native App

## Project Overview
Este es un proyecto de aplicación móvil para gestión de tareas diarias desarrollado con React Native + Expo, similar a Microsoft Teams en términos de organización y funcionalidades.

## Core Principles
- **Mobile-First**: Priorizar la experiencia móvil iOS y Android
- **Performance**: Animaciones fluidas 60fps, carga rápida de datos
- **TypeScript Strict**: Tipado estricto sin any types
- **Clean Architecture**: Separación clara de responsabilidades
- **Offline-First**: Funcional sin conexión a internet
- **Accessibility**: Soporte completo para screen readers

## General Guidelines
- **Idioma**: Todos los comentarios, variables y documentación en inglés
- **Convenciones**: camelCase para variables, PascalCase para componentes
- **Imports**: Absolute imports usando alias (@/ para src/)
- **Error Handling**: Siempre manejar errores con try/catch y user feedback
- **Testing**: Cada función/component debe tener test correspondiente

## File Structure Rules
- Un componente por archivo
- Exports por defecto para componentes principales
- Named exports para utilities y hooks
- Archivos de barrel (index.ts) para re-exports organizados

## Code Quality Standards
- ESLint + Prettier configurados
- Pre-commit hooks con Husky
- No console.logs en production
- Documentar funciones complejas con JSDoc
- Props interfaces siempre tipadas

## Security Guidelines
- Nunca hardcodear API keys o secrets
- Usar Expo SecureStore para datos sensibles
- Validar todos los inputs del usuario
- Sanitizar datos antes de almacenar en DB

## Performance Rules
- Usar React.memo para componentes que re-renderizan frecuentemente
- Implementar lazy loading para screens pesadas
- Optimizar imágenes y usar formato WebP cuando sea posible
- Usar FlatList/FlashList para listas largas
- Implementar skeleton loaders para mejor UX