# API Contracts: Tea Brewing Companion App

**Date**: 2025-01-21  
**Feature**: Tea Brewing Companion App  
**Branch**: `001-tea-brewing-app`

## Overview

This document defines the internal API contracts for the Tea Brewing Companion App. Since this is a client-only application with no backend, these contracts represent the **JavaScript module interfaces** between different parts of the application.

All modules use **vanilla JavaScript** with **JSDoc type annotations** for type safety.

---

## Module Contracts

### 1. Database Module (`src/modules/db.js`)

Provides SQLite database access and persistence.

#### Interface

```javascript
/**
 * Initialize the database and load from localStorage if exists
 * @returns {Promise<void>}
 */
export async function initDB();

/**
 * Execute a SQL query that modifies data (INSERT, UPDATE, DELETE)
 * @param {string} sql - SQL query with ? placeholders
 * @param {Array<any>} params - Parameter values
 * @returns {number} - Last inserted row ID or affected row count
 */
export function execQuery(sql, params = []);

/**
 * Execute a SQL query that returns data (SELECT)
 * @param {string} sql - SQL query with ? placeholders
 * @param {Array<any>} params - Parameter values
 * @returns {Array<Array<any>>} - Result rows as arrays
 */
export function selectQuery(sql, params = []);

/**
 * Execute a SQL query and return results as objects
 * @param {string} sql - SQL query with ? placeholders
 * @param {Array<any>} params - Parameter values
 * @param {Array<string>} columns - Column names for mapping
 * @returns {Array<Object>} - Result rows as objects
 */
export function selectObjects(sql, params = [], columns = []);

/**
 * Persist database to localStorage
 * @returns {void}
 */
export function persistDB();

/**
 * Get database instance for raw access (use sparingly)
 * @returns {Database} - sql.js Database instance
 */
export function getDB();
```

#### Example Usage

```javascript
import { initDB, selectObjects, execQuery } from './modules/db.js';

await initDB();

// Insert tea type
execQuery(
  'INSERT INTO TeaType (name, category, default_brew_time, default_temp_c) VALUES (?, ?, ?, ?)',
  ['Sencha', 'green', 120, 75]
);

// Query tea types
const greenTeas = selectObjects(
  'SELECT * FROM TeaType WHERE category = ?',
  ['green'],
  ['id', 'name', 'category', 'default_brew_time', 'default_temp_c']
);
```

---

### 2. Timer Module (`src/modules/timer.js`)

Manages countdown timers with pause/resume functionality.

#### Interface

```javascript
/**
 * Timer class for brewing countdown
 */
export class BrewTimer {
  /**
   * @param {number} durationMs - Duration in milliseconds
   * @param {string} teaType - Tea type name
   * @param {number} teaTypeId - Tea type database ID
   */
  constructor(durationMs, teaType, teaTypeId);

  /**
   * Start the timer
   * @returns {void}
   */
  start();

  /**
   * Pause the timer
   * @returns {void}
   */
  pause();

  /**
   * Resume the timer
   * @returns {void}
   */
  resume();

  /**
   * Stop the timer (cancels it)
   * @returns {void}
   */
  stop();

  /**
   * Get remaining time in milliseconds
   * @returns {number}
   */
  getRemainingMs();

  /**
   * Check if timer is active
   * @returns {boolean}
   */
  isActive();

  /**
   * Check if timer is paused
   * @returns {boolean}
   */
  isPaused();

  /**
   * Register callback for tick updates (60fps)
   * @param {function(number): void} callback - Called with remaining ms
   * @returns {function(): void} - Unsubscribe function
   */
  onTick(callback);

  /**
   * Register callback for completion
   * @param {function(): void} callback - Called when timer completes
   * @returns {function(): void} - Unsubscribe function
   */
  onComplete(callback);
}

/**
 * Timer manager for multiple simultaneous timers
 */
export class TimerManager {
  constructor();

  /**
   * Create and start a new timer
   * @param {number} durationMs - Duration in milliseconds
   * @param {string} teaType - Tea type name
   * @param {number} teaTypeId - Tea type database ID
   * @param {number} brewSessionId - Database session ID
   * @returns {string} - Timer ID
   */
  createTimer(durationMs, teaType, teaTypeId, brewSessionId);

  /**
   * Get timer by ID
   * @param {string} timerId
   * @returns {BrewTimer|null}
   */
  getTimer(timerId);

  /**
   * Remove timer by ID
   * @param {string} timerId
   * @returns {void}
   */
  removeTimer(timerId);

  /**
   * Get all active timers
   * @returns {Map<string, BrewTimer>}
   */
  getAllTimers();

  /**
   * Restore timers from database on app load
   * @returns {Promise<void>}
   */
  restoreTimers();
}
```

#### Example Usage

```javascript
import { TimerManager } from './modules/timer.js';

const manager = new TimerManager();

// Create timer for 3-minute green tea
const timerId = manager.createTimer(180000, 'Green Tea', 1, 42);

// Get timer and add listener
const timer = manager.getTimer(timerId);
timer.onTick((remainingMs) => {
  console.log(`${Math.floor(remainingMs / 1000)}s remaining`);
});

timer.onComplete(() => {
  console.log('Tea ready!');
  manager.removeTimer(timerId);
});
```

---

### 3. Notification Module (`src/modules/notifications.js`)

Handles browser notifications and audio alerts.

#### Interface

```javascript
/**
 * Request notification permission
 * @returns {Promise<'granted'|'denied'|'default'>}
 */
export async function requestPermission();

/**
 * Show notification for completed timer
 * @param {string} teaType - Tea type name
 * @returns {void}
 */
export function notifyTimerComplete(teaType);

/**
 * Play audio alert
 * @param {'bell'|'chime'|'silent'} soundType - Sound type
 * @returns {void}
 */
export function playAlert(soundType);

/**
 * Check if notifications are supported
 * @returns {boolean}
 */
export function isSupported();

/**
 * Get current notification permission status
 * @returns {'granted'|'denied'|'default'}
 */
export function getPermissionStatus();
```

#### Example Usage

```javascript
import { requestPermission, notifyTimerComplete, playAlert } from './modules/notifications.js';

// On app startup
if (await requestPermission() === 'granted') {
  console.log('Notifications enabled');
}

// When timer completes
notifyTimerComplete('Earl Grey');
playAlert('bell');
```

---

### 4. Animation Module (`src/modules/animations.js`)

Provides smooth animation utilities.

#### Interface

```javascript
/**
 * Animate element properties using requestAnimationFrame
 * @param {HTMLElement} element - Target element
 * @param {Object} props - CSS properties to animate (e.g., {opacity: 1, transform: 'scale(1)'})
 * @param {number} durationMs - Animation duration in milliseconds
 * @param {string} easing - Easing function name ('linear'|'easeInQuad'|'easeOutQuad'|'easeInOutQuad')
 * @returns {Promise<void>} - Resolves when animation completes
 */
export function animate(element, props, durationMs = 300, easing = 'easeOutQuad');

/**
 * Fade in element
 * @param {HTMLElement} element
 * @param {number} durationMs
 * @returns {Promise<void>}
 */
export function fadeIn(element, durationMs = 200);

/**
 * Fade out element
 * @param {HTMLElement} element
 * @param {number} durationMs
 * @returns {Promise<void>}
 */
export function fadeOut(element, durationMs = 200);

/**
 * Slide element in from direction
 * @param {HTMLElement} element
 * @param {'left'|'right'|'top'|'bottom'} direction
 * @param {number} durationMs
 * @returns {Promise<void>}
 */
export function slideIn(element, direction = 'left', durationMs = 300);

/**
 * Counter animation (number counting up/down)
 * @param {HTMLElement} element - Element to update with text content
 * @param {number} from - Starting number
 * @param {number} to - Ending number
 * @param {number} durationMs
 * @returns {Promise<void>}
 */
export function animateCounter(element, from, to, durationMs = 500);
```

#### Example Usage

```javascript
import { fadeIn, slideIn, animateCounter } from './modules/animations.js';

// Fade in timer display
await fadeIn(timerElement, 300);

// Slide in journal entry form
await slideIn(formElement, 'right', 350);

// Animate journal count
await animateCounter(counterElement, 0, 42, 800);
```

---

### 5. Tea Service (`src/services/tea-service.js`)

Business logic for tea types and brewing.

#### Interface

```javascript
/**
 * Get all tea types
 * @param {string} [category] - Optional category filter
 * @returns {Promise<Array<TeaType>>}
 */
export async function getAllTeaTypes(category = null);

/**
 * Get tea type by ID
 * @param {number} id
 * @returns {Promise<TeaType|null>}
 */
export async function getTeaTypeById(id);

/**
 * Get effective brewing parameters (custom or default)
 * @param {number} teaTypeId
 * @returns {Promise<{brewTime: number, temperature: number}>}
 */
export async function getBrewingParams(teaTypeId);

/**
 * Update custom brewing parameters
 * @param {number} teaTypeId
 * @param {number} [customBrewTime] - Custom brew time in seconds (or null to reset)
 * @param {number} [customTempC] - Custom temperature in Celsius (or null to reset)
 * @returns {Promise<void>}
 */
export async function updateCustomParams(teaTypeId, customBrewTime = null, customTempC = null);

/**
 * Reset tea type to defaults
 * @param {number} teaTypeId
 * @returns {Promise<void>}
 */
export async function resetToDefaults(teaTypeId);

/**
 * Search tea types by name or flavor
 * @param {string} query - Search query
 * @returns {Promise<Array<TeaType>>}
 */
export async function searchTeaTypes(query);

/**
 * @typedef {Object} TeaType
 * @property {number} id
 * @property {string} name
 * @property {string} category
 * @property {number} default_brew_time
 * @property {number|null} custom_brew_time
 * @property {number} default_temp_c
 * @property {number|null} custom_temp_c
 * @property {string|null} origin
 * @property {string|null} flavor_profile
 * @property {string|null} caffeine_level
 * @property {string|null} description
 */
```

---

### 6. Brew Session Service (`src/services/brew-service.js`)

Business logic for brew sessions.

#### Interface

```javascript
/**
 * Start a new brew session
 * @param {number} teaTypeId
 * @param {number} durationSeconds
 * @param {number} waterTempC
 * @returns {Promise<number>} - Brew session ID
 */
export async function startBrewSession(teaTypeId, durationSeconds, waterTempC);

/**
 * Pause a brew session
 * @param {number} sessionId
 * @returns {Promise<void>}
 */
export async function pauseBrewSession(sessionId);

/**
 * Resume a brew session
 * @param {number} sessionId
 * @returns {Promise<void>}
 */
export async function resumeBrewSession(sessionId);

/**
 * Complete a brew session
 * @param {number} sessionId
 * @param {number} actualDurationSeconds
 * @returns {Promise<void>}
 */
export async function completeBrewSession(sessionId, actualDurationSeconds);

/**
 * Cancel a brew session
 * @param {number} sessionId
 * @returns {Promise<void>}
 */
export async function cancelBrewSession(sessionId);

/**
 * Get active brew sessions
 * @returns {Promise<Array<BrewSession>>}
 */
export async function getActiveSessions();

/**
 * Get brew session by ID
 * @param {number} sessionId
 * @returns {Promise<BrewSession|null>}
 */
export async function getSessionById(sessionId);

/**
 * @typedef {Object} BrewSession
 * @property {number} id
 * @property {number} tea_type_id
 * @property {string} tea_name
 * @property {string} start_time
 * @property {number} duration_seconds
 * @property {string} status
 * @property {string|null} paused_at
 * @property {number} total_paused_ms
 * @property {number} water_temp_c
 */
```

---

### 7. Journal Service (`src/services/journal-service.js`)

Business logic for tasting journal.

#### Interface

```javascript
/**
 * Create journal entry
 * @param {number} teaTypeId
 * @param {Object} data
 * @param {number} [data.brewSessionId]
 * @param {number} [data.rating] - 1-5 stars
 * @param {string} [data.notes]
 * @param {string} [data.vendor]
 * @param {string} [data.purchaseDate] - YYYY-MM-DD format
 * @returns {Promise<number>} - Journal entry ID
 */
export async function createEntry(teaTypeId, data);

/**
 * Update journal entry
 * @param {number} entryId
 * @param {Object} data - Same fields as createEntry
 * @returns {Promise<void>}
 */
export async function updateEntry(entryId, data);

/**
 * Delete journal entry
 * @param {number} entryId
 * @returns {Promise<void>}
 */
export async function deleteEntry(entryId);

/**
 * Get all journal entries (paginated)
 * @param {number} [limit=50]
 * @param {number} [offset=0]
 * @returns {Promise<Array<JournalEntry>>}
 */
export async function getEntries(limit = 50, offset = 0);

/**
 * Get journal entries filtered by tea type
 * @param {number} teaTypeId
 * @returns {Promise<Array<JournalEntry>>}
 */
export async function getEntriesByTeaType(teaTypeId);

/**
 * Get statistics per tea type
 * @returns {Promise<Array<TeaStats>>}
 */
export async function getTeaStatistics();

/**
 * @typedef {Object} JournalEntry
 * @property {number} id
 * @property {number} tea_type_id
 * @property {string} tea_name
 * @property {string} category
 * @property {number|null} rating
 * @property {string|null} notes
 * @property {string|null} vendor
 * @property {string|null} purchase_date
 * @property {string} created_at
 */

/**
 * @typedef {Object} TeaStats
 * @property {string} tea_name
 * @property {number} entry_count
 * @property {number|null} avg_rating
 * @property {string|null} last_tasted
 */
```

---

## Component Events

Since we're using vanilla JavaScript without a framework, components communicate via **custom DOM events**.

### Timer Component Events

**Dispatched**:
- `timer:started` - Timer has started
  ```javascript
  { detail: { timerId: string, teaType: string, durationMs: number } }
  ```
- `timer:paused` - Timer paused
  ```javascript
  { detail: { timerId: string } }
  ```
- `timer:resumed` - Timer resumed
  ```javascript
  { detail: { timerId: string } }
  ```
- `timer:completed` - Timer finished
  ```javascript
  { detail: { timerId: string, teaType: string, sessionId: number } }
  ```
- `timer:cancelled` - Timer cancelled
  ```javascript
  { detail: { timerId: string } }
  ```

### Journal Component Events

**Dispatched**:
- `journal:created` - New entry created
  ```javascript
  { detail: { entryId: number, teaTypeId: number } }
  ```
- `journal:updated` - Entry updated
  ```javascript
  { detail: { entryId: number } }
  ```
- `journal:deleted` - Entry deleted
  ```javascript
  { detail: { entryId: number } }
  ```

### Tea Library Component Events

**Dispatched**:
- `tea:selected` - Tea type selected for brewing
  ```javascript
  { detail: { teaTypeId: number, teaName: string } }
  ```

---

## Error Handling

All async functions follow consistent error handling:

```javascript
/**
 * @throws {DatabaseError} - Database operation failed
 * @throws {ValidationError} - Invalid input data
 * @throws {NotFoundError} - Entity not found
 */
```

**Error Types**:

```javascript
export class DatabaseError extends Error {
  constructor(message, query) {
    super(message);
    this.name = 'DatabaseError';
    this.query = query;
  }
}

export class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

export class NotFoundError extends Error {
  constructor(entityType, id) {
    super(`${entityType} with ID ${id} not found`);
    this.name = 'NotFoundError';
    this.entityType = entityType;
    this.id = id;
  }
}
```

---

## Type Definitions (JSDoc)

All modules use JSDoc for type safety in vanilla JavaScript:

```javascript
/**
 * @typedef {Object} TeaBrewingParams
 * @property {number} brewTimeSeconds - Brew time in seconds
 * @property {number} temperatureC - Temperature in Celsius
 */

/**
 * @param {number} teaTypeId
 * @returns {Promise<TeaBrewingParams>}
 */
export async function getBrewingParams(teaTypeId) {
  // implementation
}
```

This enables IntelliSense and type checking in modern editors (VS Code, WebStorm).
