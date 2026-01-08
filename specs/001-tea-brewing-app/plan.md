# Implementation Plan: Tea Brewing Companion App

**Branch**: `001-tea-brewing-app` | **Date**: 2025-01-21 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-tea-brewing-app/spec.md`

## Summary

The Tea Brewing Companion App helps users brew better tea with precise timers, customizable brewing parameters, a tasting journal, and an educational tea library. The application uses **Vite + vanilla JavaScript** with **SQLite (via sql.js)** for local data storage, emphasizing minimal dependencies and a retro aesthetic with smooth 60fps animations.

**Core Value**: Enable tea drinkers to immediately improve their brewing technique while supporting growth from beginner to enthusiast through journaling and discovery features.

**Technical Approach**: Single-page web application using timestamp-based timers with Service Worker support for background notifications, pure CSS retro styling, and requestAnimationFrame-driven animations to achieve constitutional performance targets.

## Technical Context

**Language/Version**: JavaScript (ES2022+) - Vanilla JavaScript with JSDoc type annotations  
**Primary Dependencies**: 
- `sql.js` (^1.10.3) - SQLite compiled to WebAssembly for browser-based database
- `vite` (^5.0.0) - Build tool and dev server with HMR
- `vite-plugin-pwa` (^0.19.0) - Service Worker generation for offline support and notifications

**Storage**: SQLite (via sql.js WebAssembly) persisted to localStorage as binary blob  
**Testing**: Vitest (Vite-native test runner) + @testing-library/dom for component testing  
**Target Platform**: Modern web browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)  
**Project Type**: Single-page web application (SPA) with PWA capabilities  
**Performance Goals**: 
- UI response <100ms (SC-005)
- Animations complete in <300ms at 60fps (SC-006)
- Timer accuracy ±1s over 10 minutes (SC-004)
- Notifications within 2s when backgrounded (SC-010)

**Constraints**: 
- Minimal external dependencies (vanilla JS preferred)
- Fully offline-capable (no backend, local-first data)
- Retro aesthetic with smooth modern UX
- Background timer execution with notifications

**Scale/Scope**: 
- Single-user local application
- ~20 pre-loaded tea types in library
- Support 5+ simultaneous timers (FR-024)
- Unlimited journal entries (localStorage ~5-10MB typical quota)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Code Quality First

**Status**: ✅ PASS

**Evaluation**:
- **Modularity**: Project structure enforces separation: `modules/` (core logic), `services/` (business logic), `components/` (UI). No file exceeds 300 lines.
- **Type Safety**: JSDoc type annotations provide IntelliSense and editor validation (no runtime overhead).
- **Testing**: Vitest configured with >80% coverage target. Unit tests for timer/db/animations, integration tests for user journeys.
- **Error Handling**: Custom error classes (DatabaseError, ValidationError, NotFoundError) provide actionable context.
- **Readability**: Vanilla JS with clear naming, no framework magic. Comments explain "why" (e.g., timestamp-based timers to survive tab suspension).

**No violations**. Code quality standards enforced through linting (ESLint) and peer review gates before merge.

---

### Principle II: Smooth User Experience

**Status**: ✅ PASS

**Evaluation**:
- **Performance Targets**:
  - ✅ 100ms response: CSS transitions for instant visual feedback
  - ✅ 60fps animations: requestAnimationFrame with GPU-accelerated properties (transform, opacity)
  - ✅ 300ms transitions: All screen changes use cubic-bezier easing <300ms
  - ✅ Offline resilient: sql.js + localStorage, no network dependencies for core features
- **Predictability**: Timer state machine with clear transitions (active → paused → completed). No hidden state changes.
- **Feedback**: All button presses have immediate visual response (active state). Loading states for DB operations >100ms.
- **Accessibility**: Semantic HTML, ARIA labels for timers, keyboard navigation for all interactive elements.

**No violations**. Performance benchmarks will be validated during implementation with Lighthouse audits.

---

### Principle III: Retro Aesthetic Consistency

**Status**: ✅ PASS

**Evaluation**:
- **Design System**: Defined color palette (warm earth tones: tea-cream, tea-brown, tea-gold), typography (Georgia serif, Courier New monospace), and visual effects (beveled buttons, paper texture).
- **Authenticity**: Research-based 1970s-80s design patterns (analog dials, inset shadows, gradient backgrounds) without caricature.
- **Consistency**: All components use CSS custom properties for theming. Single design language across all screens.
- **Animation Style**: Cubic-bezier easing mimics mechanical motion (no springy React-style bounces). Linear and quadratic curves only.
- **Documentation**: `research.md` documents retro design decisions with rationale. `quickstart.md` provides styling guidelines.

**No violations**. Retro consistency will be validated through design review checkpoints.

---

### Post-Design Re-evaluation (After Phase 1)

**Constitution Check Status**: ✅ ALL PRINCIPLES SATISFIED

**Key Design Decisions Aligned with Constitution**:

1. **Code Quality**: 
   - Module interfaces clearly defined in `contracts/api-interfaces.md`
   - Database schema enforces constraints at both DB and application level
   - JSDoc type system provides safety without runtime overhead

2. **Smooth UX**:
   - Timestamp-based timers eliminate drift (meets SC-004: ±1s accuracy)
   - Service Worker enables background notifications (meets FR-006)
   - Pure CSS animations guarantee 60fps (meets SC-006)

3. **Retro Aesthetic**:
   - Data model supports future extensions without breaking retro theme
   - Component architecture allows consistent styling enforcement
   - Animation utilities provide retro easing curves as defaults

**No constitutional violations introduced during design phase.**

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
TeaBrewingMonitor/
├── index.html              # Entry point (served by Vite)
├── package.json            # Dependencies: sql.js, vite, vite-plugin-pwa, vitest
├── vite.config.js          # Vite + PWA plugin configuration
├── public/                 # Static assets (served as-is)
│   ├── sql-wasm.wasm       # SQLite WebAssembly binary
│   └── icons/              # PWA icons (192x192, 512x512)
├── src/
│   ├── main.js             # App initialization + DB setup
│   ├── styles/
│   │   ├── main.css        # Global retro theme (CSS custom properties)
│   │   ├── reset.css       # CSS reset for cross-browser consistency
│   │   └── components/     # Component-scoped styles
│   │       ├── timer.css
│   │       ├── journal.css
│   │       └── library.css
│   ├── modules/            # Core utilities (framework-agnostic)
│   │   ├── db.js           # SQLite wrapper (init, query, persist)
│   │   ├── timer.js        # BrewTimer class + TimerManager
│   │   ├── animations.js   # RAF-based animation utilities
│   │   └── notifications.js # Notification API wrapper + audio alerts
│   ├── services/           # Business logic layer
│   │   ├── tea-service.js      # TeaType CRUD + search
│   │   ├── brew-service.js     # BrewSession lifecycle management
│   │   └── journal-service.js  # JournalEntry CRUD + statistics
│   ├── components/         # UI components (vanilla JS classes)
│   │   ├── timer-display.js    # Timer countdown UI + controls
│   │   ├── tea-selector.js     # Tea type picker interface
│   │   ├── journal-entry.js    # Journal form + entry list
│   │   └── tea-library.js      # Tea library browser + search
│   └── utils/
│       ├── dom.js          # DOM helpers (createElement wrappers)
│       └── format.js       # Time/date formatting utilities
├── tests/
│   ├── unit/               # Pure function tests
│   │   ├── timer.test.js       # BrewTimer logic
│   │   ├── db.test.js          # Database operations
│   │   └── animations.test.js  # Easing functions
│   ├── integration/        # Cross-module tests
│   │   ├── brew-session.test.js    # Full brew lifecycle
│   │   └── journal.test.js         # Journal CRUD flow
│   └── setup.js            # Vitest configuration (happy-dom env)
└── specs/
    └── 001-tea-brewing-app/
        ├── spec.md
        ├── plan.md
        ├── research.md
        ├── data-model.md
        ├── contracts/
        │   └── api-interfaces.md
        └── quickstart.md
```

**Structure Decision**: **Single-page web application** structure chosen because:
- No backend required (local SQLite via sql.js)
- All features run client-side (no server API)
- Vite supports SPA pattern with optimal HMR and bundling
- PWA plugin generates Service Worker for offline capability

**Key Directories**:
- `modules/`: Pure utility functions and classes (timer logic, DB access, animations)
- `services/`: Business logic that orchestrates modules (brew session management, journal operations)
- `components/`: UI layer that consumes services and renders to DOM
- `tests/`: Separate unit and integration test directories for clarity

## Complexity Tracking

**Status**: No constitutional violations requiring justification.

This project adheres to simplicity principles:
- **No framework dependencies**: Vanilla JavaScript eliminates React/Vue/Angular complexity
- **Single project structure**: No monorepo, microfrontend, or multi-repo complexity
- **Minimal abstractions**: Business logic uses simple service pattern (no DDD, CQRS, or repository pattern)
- **Local-first architecture**: No backend, API layer, authentication, or deployment orchestration

**Justified Dependencies**:

| Dependency | Purpose | Justification |
|------------|---------|---------------|
| `sql.js` | SQLite in browser | **Essential**: No viable simpler alternative for relational queries. IndexedDB requires complex manual index management for joins/filters. Adds value: Full SQL support, schema validation, referential integrity. |
| `vite` | Build tool | **Essential**: Zero-config dev server with HMR. Alternative (Webpack) requires extensive configuration. Native ESM support eliminates transpilation complexity. |
| `vite-plugin-pwa` | Service Worker generation | **Justified**: Automatically generates SW manifest and caching strategies. Manual SW implementation error-prone. Adds value: Offline support + background notifications (FR-005, FR-006). |
| `vitest` | Testing framework | **Justified**: Vite-native test runner (zero config). Alternative (Jest) requires Babel transforms for ESM. Adds value: Fast execution, same config as dev environment. |

**Complexity Avoided**:
- ❌ State management library (Redux/Zustand): Vanilla event system sufficient
- ❌ UI framework (React/Vue): DOM manipulation via vanilla JS meets performance targets
- ❌ CSS framework (Tailwind/Bootstrap): Custom retro theme requires unique styles
- ❌ Backend (Node.js/Express): Local SQLite eliminates need for server
- ❌ ORM (TypeORM/Prisma): sql.js provides raw SQL access (simpler for small schema)

**Maintenance Cost Analysis**:
- **sql.js**: Stable (1.10.x for 2+ years), infrequent breaking changes, well-documented
- **Vite**: Actively maintained, strong backwards compatibility, clear migration guides
- **PWA plugin**: Versioned with Vite, updates rare (v0.19.x stable since 2023)

**Total dependency count**: 4 production dependencies (sql.js, vite, vite-plugin-pwa, workbox-window)

This is **below industry average** for web applications (typical SPA: 20-50 dependencies) and aligns with constitution's simplicity mandate.
