# Quickstart Guide: Tea Brewing Companion App

**Date**: 2025-01-21  
**Feature**: Tea Brewing Companion App  
**Branch**: `001-tea-brewing-app`

## Overview

This quickstart guide provides everything a developer needs to get the Tea Brewing Companion App running locally and understand the project structure.

---

## Prerequisites

- **Node.js**: v18+ (LTS recommended)
- **npm**: v9+ (comes with Node.js)
- **Modern Browser**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Git**: For version control

---

## Initial Setup

### 1. Clone Repository (if not already)

```bash
git clone <repository-url>
cd TeaBrewingMonitor
git checkout 001-tea-brewing-app
```

### 2. Install Dependencies

```bash
npm install
```

**Core Dependencies**:
- `sql.js` - SQLite compiled to WebAssembly for browser
- `vite` - Build tool and dev server
- `vite-plugin-pwa` - Service Worker generation for offline support

**Dev Dependencies**:
- `vitest` - Test runner
- `@testing-library/dom` - DOM testing utilities
- `happy-dom` - DOM implementation for tests

### 3. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173` (or next available port).

**Hot Module Replacement (HMR)** is enabled - changes to source files reload instantly.

---

## Project Structure

```
TeaBrewingMonitor/
├── index.html              # Entry point (served by Vite)
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
├── public/                 # Static assets (served as-is)
│   ├── sql-wasm.wasm       # SQLite WebAssembly binary
│   └── icons/              # App icons for PWA
├── src/
│   ├── main.js             # App initialization entry point
│   ├── styles/
│   │   ├── main.css        # Global retro styles
│   │   ├── reset.css       # CSS reset
│   │   └── components/     # Component-scoped styles
│   ├── modules/
│   │   ├── db.js           # Database initialization & queries
│   │   ├── timer.js        # Timer logic (BrewTimer, TimerManager)
│   │   ├── animations.js   # Animation utilities (RAF, easing)
│   │   └── notifications.js # Browser notifications & audio
│   ├── services/
│   │   ├── tea-service.js      # Tea type business logic
│   │   ├── brew-service.js     # Brew session business logic
│   │   └── journal-service.js  # Journal entry business logic
│   ├── components/
│   │   ├── timer-display.js    # Timer UI component
│   │   ├── tea-selector.js     # Tea type selection UI
│   │   ├── journal-entry.js    # Journal entry form
│   │   └── tea-library.js      # Tea library browser
│   └── utils/
│       ├── dom.js          # DOM helper utilities
│       └── format.js       # Formatting helpers (time, dates)
├── tests/
│   ├── unit/
│   │   ├── timer.test.js
│   │   ├── db.test.js
│   │   └── animations.test.js
│   ├── integration/
│   │   ├── brew-session.test.js
│   │   └── journal.test.js
│   └── setup.js            # Test configuration
└── specs/
    └── 001-tea-brewing-app/
        ├── spec.md         # Feature specification
        ├── plan.md         # Implementation plan
        ├── research.md     # Technology research
        ├── data-model.md   # Database schema
        ├── contracts/      # API interfaces
        └── quickstart.md   # This file
```

---

## Development Workflow

### Run Development Server

```bash
npm run dev
```

- Opens dev server at `http://localhost:5173`
- Hot reloads on file changes
- Console shows build errors and warnings

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Build for Production

```bash
npm run build
```

Output is in `dist/` directory. Includes:
- Minified JavaScript
- Optimized CSS
- Service Worker for PWA
- Static assets

### Preview Production Build

```bash
npm run preview
```

Serves the production build locally at `http://localhost:4173`.

---

## Key Development Concepts

### 1. Database Initialization

The SQLite database is initialized on first app load:

```javascript
// src/modules/db.js
import initSqlJs from 'sql.js';

export async function initDB() {
  const SQL = await initSqlJs({
    locateFile: file => `/sql-wasm.wasm`
  });
  
  // Try to restore from localStorage
  const saved = localStorage.getItem('teaDB');
  if (saved) {
    const data = new Uint8Array(JSON.parse(saved));
    db = new SQL.Database(data);
  } else {
    db = new SQL.Database();
    createSchema();
    seedTeaTypes();
  }
}

// Persist to localStorage after mutations
export function persistDB() {
  const data = db.export();
  localStorage.setItem('teaDB', JSON.stringify(Array.from(data)));
}
```

**Important**: Always call `persistDB()` after INSERT/UPDATE/DELETE operations.

### 2. Timer Architecture

Timers use **timestamp-based calculation** to survive tab suspension:

```javascript
// src/modules/timer.js
export class BrewTimer {
  constructor(durationMs, teaType, teaTypeId) {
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
}
```

**RAF Update Loop** runs at 60fps to update UI:

```javascript
const animate = () => {
  timers.forEach(timer => {
    updateTimerDisplay(timer.id, timer.getRemainingMs());
  });
  requestAnimationFrame(animate);
};
requestAnimationFrame(animate);
```

### 3. Retro Styling

All styles use CSS custom properties for theming:

```css
/* src/styles/main.css */
:root {
  --tea-cream: #f5e6d3;
  --tea-brown: #8b6f47;
  --tea-gold: #d4a574;
  --tea-rust: #a0522d;
  
  --font-serif: Georgia, serif;
  --font-mono: 'Courier New', monospace;
  
  --transition-fast: 0.15s cubic-bezier(0.25, 0.1, 0.25, 1);
  --transition-normal: 0.3s cubic-bezier(0.25, 0.1, 0.25, 1);
}

.tea-button {
  background: linear-gradient(135deg, var(--tea-gold), var(--tea-rust));
  transition: all var(--transition-fast);
}

.tea-button:active {
  transform: translate(2px, 2px);
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.2);
}
```

### 4. Component Pattern

Components are plain JavaScript classes that render to the DOM:

```javascript
// src/components/timer-display.js
export class TimerDisplay {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.timer = null;
    this.rafId = null;
  }

  render() {
    this.container.innerHTML = `
      <div class="timer-dial">
        <div class="timer-digits">00:00</div>
        <button class="timer-button" data-action="start">Start</button>
      </div>
    `;
    this.attachEventListeners();
  }

  attachEventListeners() {
    this.container.querySelector('[data-action="start"]')
      .addEventListener('click', () => this.start());
  }

  start() {
    // Timer logic
    this.updateDisplay();
  }

  updateDisplay() {
    const animate = () => {
      if (this.timer.getRemainingMs() > 0) {
        this.renderTime(this.timer.getRemainingMs());
        this.rafId = requestAnimationFrame(animate);
      } else {
        this.onComplete();
      }
    };
    this.rafId = requestAnimationFrame(animate);
  }
}
```

---

## Common Tasks

### Add a New Tea Type (Programmatically)

```javascript
import { execQuery, persistDB } from './modules/db.js';

execQuery(
  `INSERT INTO TeaType 
   (name, category, default_brew_time, default_temp_c, flavor_profile, caffeine_level)
   VALUES (?, ?, ?, ?, ?, ?)`,
  ['Dragon Well', 'green', 150, 80, 'Nutty, sweet, chestnuts', 'medium']
);
persistDB();
```

### Create a Brew Session

```javascript
import { startBrewSession } from './services/brew-service.js';

const sessionId = await startBrewSession(
  1,      // teaTypeId
  180,    // durationSeconds
  80      // waterTempC
);
console.log(`Started session ${sessionId}`);
```

### Create a Journal Entry

```javascript
import { createEntry } from './services/journal-service.js';

const entryId = await createEntry(1, {
  rating: 4,
  notes: 'Lovely vegetal notes with a hint of sweetness',
  vendor: 'Tea Masters',
  purchaseDate: '2025-01-15'
});
```

### Customize Animations

Edit easing functions in `src/modules/animations.js`:

```javascript
const easings = {
  linear: t => t,
  easeInQuad: t => t * t,
  easeOutQuad: t => 1 - (1 - t) * (1 - t),
  easeInOutQuad: t => t < 0.5 ? 2*t*t : -1 + (4 - 2*t)*t,
  // Add custom retro easing
  mechanic: t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2
};
```

---

## Testing

### Unit Test Example

```javascript
// tests/unit/timer.test.js
import { describe, it, expect, beforeEach } from 'vitest';
import { BrewTimer } from '../../src/modules/timer.js';

describe('BrewTimer', () => {
  let timer;

  beforeEach(() => {
    timer = new BrewTimer(5000, 'Green Tea', 1);
  });

  it('should initialize with correct duration', () => {
    expect(timer.durationMs).toBe(5000);
    expect(timer.teaType).toBe('Green Tea');
  });

  it('should calculate remaining time', async () => {
    timer.start();
    await new Promise(resolve => setTimeout(resolve, 1000));
    const remaining = timer.getRemainingMs();
    expect(remaining).toBeLessThan(5000);
    expect(remaining).toBeGreaterThan(3900);
  });

  it('should pause and resume', () => {
    timer.start();
    timer.pause();
    expect(timer.isPaused()).toBe(true);
    timer.resume();
    expect(timer.isPaused()).toBe(false);
  });
});
```

### Integration Test Example

```javascript
// tests/integration/brew-session.test.js
import { describe, it, expect, beforeEach } from 'vitest';
import { initDB } from '../../src/modules/db.js';
import { startBrewSession, completeBrewSession, getSessionById } from '../../src/services/brew-service.js';

describe('Brew Session Lifecycle', () => {
  beforeEach(async () => {
    await initDB();
  });

  it('should complete full brew session flow', async () => {
    // Start session
    const sessionId = await startBrewSession(1, 180, 80);
    expect(sessionId).toBeGreaterThan(0);

    // Get session
    const session = await getSessionById(sessionId);
    expect(session.status).toBe('active');
    expect(session.duration_seconds).toBe(180);

    // Complete session
    await completeBrewSession(sessionId, 180);
    const completed = await getSessionById(sessionId);
    expect(completed.status).toBe('completed');
  });
});
```

---

## Debugging

### Enable Verbose Logging

Add to `src/main.js`:

```javascript
window.DEBUG = true;

// Wrap database operations
const originalExec = execQuery;
execQuery = (sql, params) => {
  if (window.DEBUG) console.log('SQL:', sql, params);
  return originalExec(sql, params);
};
```

### Inspect Database

In browser console:

```javascript
import { getDB } from './modules/db.js';
const db = getDB();
const result = db.exec('SELECT * FROM TeaType');
console.table(result[0].values);
```

### View localStorage Database

```javascript
const saved = localStorage.getItem('teaDB');
console.log('DB size:', saved.length, 'bytes');
```

---

## Performance Tips

1. **Batch DOM Updates**: Update multiple elements in one RAF cycle
2. **Use CSS Transitions**: Prefer CSS over JS for simple animations
3. **Debounce User Input**: Delay expensive operations (search, filtering)
4. **Lazy Load Library Content**: Load tea descriptions on-demand
5. **Optimize Bundle**: Use code splitting for large modules

---

## Deployment

### Build Static Site

```bash
npm run build
```

Deploy `dist/` folder to any static hosting:
- **GitHub Pages**: Push to `gh-pages` branch
- **Netlify**: Drag-and-drop `dist/` folder
- **Vercel**: Connect Git repository
- **Cloudflare Pages**: Connect repository or upload

### PWA Installation

After deployment, users can install the app:
1. Visit the URL in a modern browser
2. Look for "Install" prompt or browser menu option
3. App installs as standalone application
4. Works offline thanks to Service Worker

---

## Troubleshooting

### Issue: "sql-wasm.wasm not found"

**Solution**: Ensure `public/sql-wasm.wasm` exists. Copy from `node_modules/sql.js/dist/`:

```bash
cp node_modules/sql.js/dist/sql-wasm.wasm public/
```

### Issue: Timer notifications not working

**Solution**: Check permission status in console:

```javascript
console.log(Notification.permission); // Should be 'granted'
```

Request permission again:

```javascript
Notification.requestPermission();
```

### Issue: Tests failing with "DOM not available"

**Solution**: Ensure `vitest.config.js` uses `happy-dom`:

```javascript
export default {
  test: {
    environment: 'happy-dom'
  }
};
```

### Issue: Styles not loading in production

**Solution**: Check Vite config for CSS handling:

```javascript
// vite.config.js
export default {
  build: {
    cssCodeSplit: false, // Bundle all CSS
    rollupOptions: {
      output: {
        assetFileNames: 'assets/[name].[hash][extname]'
      }
    }
  }
};
```

---

## Next Steps

1. Review `specs/001-tea-brewing-app/spec.md` for full feature requirements
2. Check `specs/001-tea-brewing-app/data-model.md` for database schema
3. Read `specs/001-tea-brewing-app/contracts/api-interfaces.md` for module interfaces
4. Start implementing features by priority (P1 → P5)
5. Write tests for each new feature
6. Run `npm test` before committing changes

For questions or issues, refer to the implementation plan or feature spec documents.
