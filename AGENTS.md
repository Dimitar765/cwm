# Agent Coding Guidelines for ChatWithMe

This file provides coding guidelines for agentic agents working on this codebase.

---

## Project Overview

ChatWithMe is a React + TypeScript frontend with an Express + TypeScript backend. The frontend is in the root directory, and the backend is in `backend/`.

- **Frontend**: Vite + React 19 + TypeScript + Tailwind CSS v4 + Zustand
- **Backend**: Express + TypeScript + better-sqlite3 + LangChain

---

## Build, Lint, and Test Commands

### Frontend (Root Directory)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server on port 5555 |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm run preview` | Preview production build |

### Backend (`backend/` Directory)

| Command | Description |
|---------|-------------|
| `cd backend && npm run dev` | Start dev server with hot reload (tsx) |
| `cd backend && npm run build` | Compile TypeScript to `dist/` |
| `cd backend && npm run start` | Start production server from `dist/` |

### Running a Single Test

**Note**: This project has no test framework configured. Do not add tests unless explicitly requested.

---

## Code Style Guidelines

### General Principles

- Use **TypeScript strict mode** — all code must be type-safe
- Prefer **named exports** over default exports
- Use **absolute imports** with `@/` alias (e.g., `@/components`, `@/stores`)
- Keep files focused and reasonably small (< 200 lines when possible)

### Imports

```typescript
// ✅ Good - absolute imports with @/ alias
import { useState } from 'react'
import { Sidebar, ChatArea } from '@/components'
import { useModelStore } from '@/stores'
import type { Message } from '@/types'

// ❌ Bad - relative paths from deep directories
import { Component } from '../../../../components'
```

### React Components

- Use **named exports**: `export const ComponentName`
- Use `React.FC` type for functional components
- Define component props with explicit interfaces
- Use `cn()` utility for conditional className merging

```typescript
interface ChatMessageProps {
  message: Message
  isStreaming?: boolean
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  return <div>{message.content}</div>
}
```

### Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `ChatArea`, `ModelSelector` |
| React hooks | camelCase (use prefix) | `useModelStore` |
| Functions | camelCase | `fetchModels` |
| Variables | camelCase | `selectedModel` |
| Interfaces/Types | PascalCase | `ModelState`, `Message` |
| Constants | UPPER_SNAKE_CASE | `DEFAULT_OPTIONS` |

### TypeScript

- Always define **explicit return types** for functions when non-trivial
- Use `interface` for object shapes, `type` for unions/intersections
- Use `import type` for type-only imports
- Avoid `any` — use `unknown` when type is truly unknown

### Error Handling

- Always use `try/catch` for async operations
- Check error type with `instanceof Error`
- Provide user-friendly error messages

```typescript
// ✅ Good
try {
  const models = await fetchModels()
  set({ models })
} catch (error) {
  set({ error: error instanceof Error ? error.message : 'Failed to fetch models' })
}

// ❌ Bad - empty catch
try { await doSomething() } catch (e) { console.error(e) }
```

### State Management (Zustand)

- Define store interfaces with explicit property types
- Use `create<StoreName>()` generic for type safety
- Keep stores focused (separate stores for separate domains)

```typescript
interface ModelState {
  models: Model[]
  selectedModel: string | null
  fetchModels: () => Promise<void>
}

export const useModelStore = create<ModelState>((set) => ({
  models: [],
  selectedModel: null,
}))
```

### Styling (Tailwind CSS v4)

- Use Tailwind utility classes for all styling
- Define custom theme in `src/index.css` using `@theme` block
- Use `cn()` utility for conditional classes

```typescript
// ✅ Good
<div className={cn('flex-1', isActive && 'bg-blue-600')} />

// ❌ Bad - inline styles
<div style={{ display: 'flex' }} />
```

### File Organization

```
src/
├── components/     # React components
├── lib/            # Utilities
├── stores/         # Zustand stores
├── types/         # TypeScript interfaces
└── utils/          # API calls
```

### Additional Rules

- **No console.log in production code** — use proper logging or remove
- **Handle loading and error states** in all async operations
- **Use proper HTTP methods** (GET for reads, POST for mutations)
- **Validate input** with Zod schemas in backend routes
- **Keep components small** — extract sub-components when logical
