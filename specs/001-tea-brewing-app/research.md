# Research: Tea Brewing Companion App

**Date**: 2025-01-21  
**Feature**: Tea Brewing Companion App  
**Branch**: `001-tea-brewing-app`

## Phase 0: Technology Decisions & Research Findings

### 1. Database Technology: sql.js (WebAssembly SQLite)

**Decision**: Use sql.js for local SQLite database in browser

**Rationale**:
- Full SQL support with familiar syntax
- Synchronous API suitable for simple CRUD operations
- Can be persisted to localStorage/IndexedDB as binary blob
- ~500KB gzipped - acceptable for this use case
- No backend required - aligns with local-first architecture

**Alternatives Considered**:
- **IndexedDB**: Native browser API, no external dependencies, but more complex async API and less familiar query syntax
- **localStorage with JSON**: Too simple for relational queries (tea types, journal entries, brew sessions)
- **Web SQL**: Deprecated in modern browsers

**Implementation Pattern**:
```javascript
// Initialize database on app start
import initSqlJs from 'sql.js';
const SQL = await initSqlJs({ locateFile: file => `/assets/${file}` });
const db = new SQL.Database();

// Persist to localStorage after each transaction
const data = db.export();
localStorage.setItem('teaDB', JSON.stringify(Array.from(data)));

// Restore from localStorage on load
const stored = localStorage.getItem('teaDB');
if (stored) {
  const data = new Uint8Array(JSON.parse(stored));
  db = new SQL.Database(data);
}
```

---

### 2. Timer Implementation: Timestamp-Based with Service Worker

**Decision**: Use wall-clock timestamps + Service Worker for background timer reliability

**Rationale**:
- `setInterval`/`setTimeout` pause when tabs are backgrounded or suspended
- Timestamp-based calculation eliminates drift over long periods
- Service Workers can send notifications even when tab is inactive
- Meets FR-005 (background timers) and FR-006 (notifications) requirements
- Achieves SC-004 accuracy (±1 second over 10 minutes)

**Alternatives Considered**:
- **setInterval only**: Stops when tab suspended - fails FR-005
- **Web Workers**: Don't have access to Notification API
- **Page Visibility API + localStorage**: Partial solution but still misses notifications when app closed

**Implementation Pattern**:
```javascript
class TeaTimer {
  constructor(durationMs, teaType) {
    this.durationMs = durationMs;
    this.teaType = teaType;
    this.startTime = performance.now();
    this.pausedAt = null;
    this.totalPausedMs = 0;
  }

  getRemainingMs() {
    if (this.pausedAt) return this.durationMs - this.totalPausedMs;
    const elapsed = performance.now() - this.startTime - this.totalPausedMs;
    return Math.max(0, this.durationMs - elapsed);
  }

  pause() { this.pausedAt = performance.now(); }
  
  resume() {
    if (this.pausedAt) {
      this.totalPausedMs += performance.now() - this.pausedAt;
      this.pausedAt = null;
    }
  }
}

// Service Worker notification
self.registration.showNotification('Green Tea Ready!', {
  tag: 'tea-timer',
  requireInteraction: true,
  badge: '/assets/icon-badge.png'
});
```

---

### 3. Animation Strategy: CSS Transitions + RAF for 60fps

**Decision**: Use CSS transitions for state changes, requestAnimationFrame for continuous animations

**Rationale**:
- CSS transitions are GPU-accelerated and automatically 60fps
- Using `transform` and `opacity` avoids layout recalculations
- Cubic-bezier easing curves match retro mechanical feel (non-springy)
- Meets SC-005 (100ms response) and SC-006 (300ms transitions)
- Vanilla JS approach - no animation library needed

**Alternatives Considered**:
- **GSAP/Anime.js**: Powerful but adds 50-100KB and unnecessary complexity
- **Web Animations API**: Good native option but less browser support than CSS transitions
- **Canvas animations**: Overkill for UI transitions

**Implementation Pattern**:
```javascript
// CSS for simple transitions
.timer-display {
  transition: transform 0.3s cubic-bezier(0.25, 0.1, 0.25, 1),
              opacity 0.2s ease-out;
}

// RAF for smooth countdown updates
class TimerDisplay {
  start() {
    const animate = () => {
      const remaining = this.timer.getRemainingMs();
      this.updateDigits(remaining);
      if (remaining > 0) {
        this.rafId = requestAnimationFrame(animate);
      }
    };
    this.rafId = requestAnimationFrame(animate);
  }
  
  updateDigits(ms) {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    this.element.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
}
```

**Retro Easing Functions**:
- `cubic-bezier(0.25, 0.1, 0.25, 1)` - Mechanical ease (subtle acceleration)
- `ease-out-quad` - Decelerating motion (analog dial slowdown)
- `linear` - Constant speed (old clock hands)

---

### 4. Retro Aesthetic Implementation

**Decision**: CSS gradients, box-shadows, and custom fonts for retro styling without image assets

**Rationale**:
- Pure CSS retro effects keep bundle size minimal
- GPU-accelerated gradients and shadows perform well
- Web fonts (Google Fonts) load asynchronously - no blocking
- Aligns with minimal dependencies requirement
- Meets FR-030 (retro/vintage aesthetic)

**Color Palette** (Warm, Earthy Tones):
```css
:root {
  --tea-cream: #f5e6d3;     /* Parchment background */
  --tea-brown: #8b6f47;     /* Wood frame borders */
  --tea-gold: #d4a574;      /* Accent highlights */
  --tea-rust: #a0522d;      /* Active elements */
  --tea-sage: #6b8e6f;      /* Green tea accent */
  --tea-amber: #d97706;     /* Alert notifications */
}
```

**Typography**:
- Headers: `Georgia, serif` (classic, warm)
- Body: `system-ui, sans-serif` (readable, no font loading)
- Monospace: `'Courier New', monospace` (retro digital displays)

**Visual Effects**:
```css
/* Beveled button (1980s style) */
.tea-button {
  background: linear-gradient(135deg, var(--tea-gold), var(--tea-rust));
  border: 2px solid var(--tea-brown);
  border-top-color: var(--tea-cream);
  border-left-color: var(--tea-cream);
  box-shadow: 
    inset 0 1px 0 rgba(255,255,255,0.3),
    0 4px 8px rgba(0,0,0,0.3);
}

/* Paper texture effect */
.tea-card {
  background: 
    repeating-linear-gradient(90deg, 
      rgba(0,0,0,0.02) 0px, 
      rgba(0,0,0,0.02) 2px, 
      transparent 2px, 
      transparent 4px),
    linear-gradient(135deg, var(--tea-cream), #e8dcc8);
}

/* Analog dial appearance */
.timer-dial {
  background: radial-gradient(circle at 30% 30%, #f9f3e6, #e8dcc8);
  box-shadow: 
    inset 0 2px 5px rgba(255,255,255,0.5),
    inset 0 -2px 5px rgba(0,0,0,0.2),
    0 8px 16px rgba(0,0,0,0.15);
  border-radius: 50%;
}
```

---

### 5. Testing Strategy: Vitest + Testing Library

**Decision**: Vitest for unit tests, manual testing for integration

**Rationale**:
- Vitest integrates natively with Vite - zero config
- Fast execution with ES modules support
- Compatible with Testing Library for DOM testing
- Sufficient for FR requirements without E2E complexity
- Meets testing requirements in constitution (>80% coverage)

**Alternatives Considered**:
- **Jest**: Requires Babel transform for ESM - adds complexity
- **Playwright/Cypress**: E2E overkill for local-first app
- **No testing**: Violates constitution principle I (Code Quality First)

**Test Structure**:
```
tests/
├── unit/
│   ├── timer.test.js
│   ├── db.test.js
│   └── animations.test.js
├── integration/
│   ├── brew-session.test.js
│   └── journal.test.js
└── setup.js
```

---

### 6. Vite Configuration & Build Strategy

**Decision**: Standard Vite vanilla-js template with PWA plugin for Service Worker

**Rationale**:
- Vite's dev server provides instant HMR - fast iteration
- Built-in code splitting and tree-shaking
- PWA plugin generates Service Worker automatically
- Minimal config required - aligns with simplicity goal

**Key Dependencies**:
```json
{
  "dependencies": {
    "sql.js": "^1.10.3"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "vite-plugin-pwa": "^0.19.0",
    "vitest": "^1.0.0",
    "@testing-library/dom": "^9.0.0",
    "happy-dom": "^12.0.0"
  }
}
```

**Project Structure**:
```
/
├── index.html
├── vite.config.js
├── package.json
├── src/
│   ├── main.js
│   ├── styles/
│   │   └── main.css
│   ├── modules/
│   │   ├── db.js
│   │   ├── timer.js
│   │   ├── animations.js
│   │   └── notifications.js
│   └── components/
│       ├── timer-display.js
│       ├── tea-selector.js
│       └── journal-entry.js
└── tests/
```

---

## Summary of Key Technical Decisions

| Area | Technology | Justification |
|------|-----------|---------------|
| **Database** | sql.js (SQLite WASM) | Full SQL, local-first, no backend needed |
| **Timers** | Timestamp-based + Service Worker | Background reliability, notification support |
| **Animations** | CSS transitions + requestAnimationFrame | 60fps performance, retro easing curves |
| **Styling** | Pure CSS gradients/shadows | No image assets, GPU-accelerated |
| **Testing** | Vitest + Testing Library | Vite-native, fast, sufficient coverage |
| **Build** | Vite + PWA plugin | Fast dev, automatic Service Worker |

**Performance Targets Achieved**:
- SC-004: Timestamp-based timers ±1s accuracy ✓
- SC-005: CSS transitions <100ms response ✓
- SC-006: Animations complete in <300ms ✓
- SC-009: sql.js + localStorage fully offline ✓
- SC-010: Service Worker notifications <2s ✓

All decisions align with constitution principles: minimal dependencies, smooth UX, retro aesthetic consistency.
