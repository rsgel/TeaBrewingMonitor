# Data Model: Tea Brewing Companion App

**Date**: 2025-01-21  
**Feature**: Tea Brewing Companion App  
**Branch**: `001-tea-brewing-app`

## Overview

This document defines the data entities, relationships, and validation rules for the Tea Brewing Companion App. All data is stored locally using SQLite (via sql.js) with no backend dependencies.

---

## Entities

### 1. TeaType

Represents a tea category with brewing parameters and library information.

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTOINCREMENT | Unique identifier |
| `name` | TEXT | NOT NULL, UNIQUE | Tea type name (e.g., "Green Tea", "Earl Grey") |
| `category` | TEXT | NOT NULL | Category: 'green', 'black', 'white', 'oolong', 'herbal', 'puerh' |
| `default_brew_time` | INTEGER | NOT NULL, CHECK(> 0) | Default brew time in seconds |
| `custom_brew_time` | INTEGER | NULL, CHECK(> 0 OR NULL) | User-customized brew time (overrides default) |
| `default_temp_c` | INTEGER | NOT NULL, CHECK(>= 60 AND <= 100) | Default water temperature in Celsius |
| `custom_temp_c` | INTEGER | NULL, CHECK(>= 60 AND <= 100 OR NULL) | User-customized temperature |
| `origin` | TEXT | NULL | Origin region (e.g., "China", "Japan") |
| `flavor_profile` | TEXT | NULL | Flavor description (e.g., "Floral, grassy, vegetal") |
| `caffeine_level` | TEXT | NULL | 'none', 'low', 'medium', 'high' |
| `description` | TEXT | NULL | Detailed tea information for library |
| `is_custom` | INTEGER | DEFAULT 0 | 1 if user-created, 0 if pre-loaded |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Creation timestamp |

**Validation Rules**:
- `name` must be unique and non-empty
- `default_brew_time` and `custom_brew_time` must be positive integers (seconds)
- `default_temp_c` and `custom_temp_c` must be between 60-100°C
- `category` must be one of: 'green', 'black', 'white', 'oolong', 'herbal', 'puerh'
- `caffeine_level` must be one of: 'none', 'low', 'medium', 'high' (or NULL)

**Business Logic**:
- `getBrewTime()`: Returns `custom_brew_time` if set, else `default_brew_time`
- `getTemperature()`: Returns `custom_temp_c` if set, else `default_temp_c`
- `resetToDefaults()`: Sets `custom_brew_time` and `custom_temp_c` to NULL

**Indexes**:
```sql
CREATE INDEX idx_teatype_category ON TeaType(category);
CREATE INDEX idx_teatype_name ON TeaType(name);
```

---

### 2. BrewSession

Represents an active or completed brewing session.

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTOINCREMENT | Unique identifier |
| `tea_type_id` | INTEGER | NOT NULL, FOREIGN KEY → TeaType(id) | Associated tea type |
| `start_time` | DATETIME | NOT NULL | Session start timestamp |
| `duration_seconds` | INTEGER | NOT NULL, CHECK(> 0) | Planned brew duration |
| `actual_duration_seconds` | INTEGER | NULL | Actual duration if stopped early |
| `status` | TEXT | NOT NULL | 'active', 'paused', 'completed', 'cancelled' |
| `paused_at` | DATETIME | NULL | Timestamp when paused (if applicable) |
| `total_paused_ms` | INTEGER | DEFAULT 0 | Total milliseconds spent paused |
| `completed_at` | DATETIME | NULL | Completion timestamp |
| `water_temp_c` | INTEGER | NOT NULL | Water temperature used (copied from TeaType) |
| `journal_entry_id` | INTEGER | NULL, FOREIGN KEY → JournalEntry(id) | Linked journal entry (if logged) |

**Validation Rules**:
- `tea_type_id` must reference valid TeaType
- `duration_seconds` must be positive
- `status` must be one of: 'active', 'paused', 'completed', 'cancelled'
- `paused_at` must be NULL unless status is 'paused'
- `completed_at` must be set when status is 'completed' or 'cancelled'
- `water_temp_c` must be between 60-100°C

**Business Logic**:
- `getRemainingMs()`: Calculates remaining time based on timestamps
- `pause()`: Sets status to 'paused', records `paused_at`
- `resume()`: Updates `total_paused_ms`, clears `paused_at`, sets status to 'active'
- `complete()`: Sets status to 'completed', records `completed_at` and `actual_duration_seconds`

**Indexes**:
```sql
CREATE INDEX idx_brewsession_status ON BrewSession(status);
CREATE INDEX idx_brewsession_start ON BrewSession(start_time DESC);
CREATE INDEX idx_brewsession_teatype ON BrewSession(tea_type_id);
```

---

### 3. JournalEntry

Represents a tasting note/journal entry for a tea experience.

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTOINCREMENT | Unique identifier |
| `tea_type_id` | INTEGER | NOT NULL, FOREIGN KEY → TeaType(id) | Associated tea type |
| `brew_session_id` | INTEGER | NULL, FOREIGN KEY → BrewSession(id) | Linked brew session (optional) |
| `rating` | INTEGER | NULL, CHECK(>= 1 AND <= 5) | 1-5 star rating |
| `notes` | TEXT | NULL | Tasting notes (free text) |
| `vendor` | TEXT | NULL | Vendor/brand name |
| `purchase_date` | DATE | NULL | Purchase date |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Entry creation timestamp |
| `updated_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

**Validation Rules**:
- `tea_type_id` must reference valid TeaType
- `rating` must be 1-5 (or NULL)
- At least one of `rating` or `notes` must be present (enforced at application level)
- `purchase_date` must be valid date format (YYYY-MM-DD)

**Business Logic**:
- `updateTimestamp()`: Sets `updated_at` to current timestamp on edit
- `getTeaTypeName()`: Joins with TeaType to retrieve tea name

**Indexes**:
```sql
CREATE INDEX idx_journalentry_teatype ON JournalEntry(tea_type_id);
CREATE INDEX idx_journalentry_created ON JournalEntry(created_at DESC);
CREATE INDEX idx_journalentry_rating ON JournalEntry(rating);
```

---

### 4. UserPreference

Stores global user preferences and app settings.

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `key` | TEXT | PRIMARY KEY | Preference key |
| `value` | TEXT | NOT NULL | Preference value (JSON-encoded if complex) |
| `updated_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

**Predefined Keys**:
- `notifications_enabled`: "true" / "false"
- `temperature_unit`: "celsius" / "fahrenheit"
- `theme`: "retro-warm" / "retro-cool" (future extension)
- `onboarding_completed`: "true" / "false"
- `timer_sound`: "bell" / "chime" / "silent"

**Validation Rules**:
- `key` must be non-empty
- `value` must be valid JSON if storing complex data

**Business Logic**:
- `get(key, default)`: Retrieves preference or returns default
- `set(key, value)`: Updates preference and timestamp

---

## Relationships

### Entity Relationship Diagram

```
TeaType (1) ────< (N) BrewSession
    │                      │
    │                      │ (1:0..1)
    │                      ├──> JournalEntry
    │                      
    └────< (N) JournalEntry
```

**Relationships**:

1. **TeaType → BrewSession**: One-to-Many
   - One TeaType can have multiple BrewSessions
   - Each BrewSession references exactly one TeaType
   - Cascade: ON DELETE RESTRICT (can't delete TeaType with active sessions)

2. **TeaType → JournalEntry**: One-to-Many
   - One TeaType can have multiple JournalEntries
   - Each JournalEntry references exactly one TeaType
   - Cascade: ON DELETE RESTRICT (preserve journal history)

3. **BrewSession → JournalEntry**: One-to-Zero-or-One
   - A BrewSession may optionally link to one JournalEntry
   - A JournalEntry may reference a BrewSession (or be standalone)
   - Cascade: ON DELETE SET NULL (preserve journal if session deleted)

---

## State Transitions

### BrewSession Status Flow

```
       ┌─────────┐
       │ active  │ ◄──────┐
       └────┬────┘        │
            │             │ resume()
        pause() ┌─────────┴────┐
            │   │    paused    │
            ▼   └──────────────┘
       ┌────────────┐
       │  completed │
       └────────────┘
            ▲
            │ complete()
            │
       ┌────────────┐
       │ cancelled  │
       └────────────┘
```

**Valid Transitions**:
- `active` → `paused`: User pauses timer
- `paused` → `active`: User resumes timer
- `active` → `completed`: Timer reaches zero or user manually completes
- `active` → `cancelled`: User stops/cancels timer
- `paused` → `cancelled`: User cancels while paused

**Invariants**:
- `completed` and `cancelled` are terminal states (no further transitions)
- `paused_at` must be NULL when status is not 'paused'
- `completed_at` must be set when entering 'completed' or 'cancelled'

---

## Database Schema (SQL)

```sql
-- TeaType table
CREATE TABLE TeaType (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL CHECK(category IN ('green','black','white','oolong','herbal','puerh')),
    default_brew_time INTEGER NOT NULL CHECK(default_brew_time > 0),
    custom_brew_time INTEGER CHECK(custom_brew_time > 0 OR custom_brew_time IS NULL),
    default_temp_c INTEGER NOT NULL CHECK(default_temp_c >= 60 AND default_temp_c <= 100),
    custom_temp_c INTEGER CHECK(custom_temp_c >= 60 AND custom_temp_c <= 100 OR custom_temp_c IS NULL),
    origin TEXT,
    flavor_profile TEXT,
    caffeine_level TEXT CHECK(caffeine_level IN ('none','low','medium','high') OR caffeine_level IS NULL),
    description TEXT,
    is_custom INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_teatype_category ON TeaType(category);
CREATE INDEX idx_teatype_name ON TeaType(name);

-- BrewSession table
CREATE TABLE BrewSession (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tea_type_id INTEGER NOT NULL,
    start_time DATETIME NOT NULL,
    duration_seconds INTEGER NOT NULL CHECK(duration_seconds > 0),
    actual_duration_seconds INTEGER,
    status TEXT NOT NULL CHECK(status IN ('active','paused','completed','cancelled')),
    paused_at DATETIME,
    total_paused_ms INTEGER DEFAULT 0,
    completed_at DATETIME,
    water_temp_c INTEGER NOT NULL CHECK(water_temp_c >= 60 AND water_temp_c <= 100),
    journal_entry_id INTEGER,
    FOREIGN KEY (tea_type_id) REFERENCES TeaType(id) ON DELETE RESTRICT,
    FOREIGN KEY (journal_entry_id) REFERENCES JournalEntry(id) ON DELETE SET NULL
);

CREATE INDEX idx_brewsession_status ON BrewSession(status);
CREATE INDEX idx_brewsession_start ON BrewSession(start_time DESC);
CREATE INDEX idx_brewsession_teatype ON BrewSession(tea_type_id);

-- JournalEntry table
CREATE TABLE JournalEntry (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tea_type_id INTEGER NOT NULL,
    brew_session_id INTEGER,
    rating INTEGER CHECK(rating >= 1 AND rating <= 5 OR rating IS NULL),
    notes TEXT,
    vendor TEXT,
    purchase_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tea_type_id) REFERENCES TeaType(id) ON DELETE RESTRICT,
    FOREIGN KEY (brew_session_id) REFERENCES BrewSession(id) ON DELETE SET NULL
);

CREATE INDEX idx_journalentry_teatype ON JournalEntry(tea_type_id);
CREATE INDEX idx_journalentry_created ON JournalEntry(created_at DESC);
CREATE INDEX idx_journalentry_rating ON JournalEntry(rating);

-- UserPreference table
CREATE TABLE UserPreference (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Seed Data (Pre-loaded Tea Types)

The following tea types will be pre-loaded on first app launch:

| Name | Category | Default Time (s) | Default Temp (°C) | Caffeine | Flavor Profile |
|------|----------|------------------|-------------------|----------|----------------|
| Green Tea | green | 180 | 80 | medium | Grassy, vegetal, fresh |
| Black Tea | black | 240 | 95 | high | Bold, malty, robust |
| White Tea | white | 240 | 85 | low | Delicate, floral, subtle |
| Oolong Tea | oolong | 210 | 90 | medium | Complex, fruity, floral |
| Herbal Tea | herbal | 300 | 100 | none | Varies by blend |
| Earl Grey | black | 240 | 95 | high | Citrus, bergamot, bold |
| Chamomile | herbal | 300 | 100 | none | Floral, apple-like, calming |
| Jasmine Green | green | 180 | 80 | medium | Jasmine, sweet, aromatic |
| Matcha | green | 0 | 80 | high | Umami, grassy, rich |
| Pu-erh | puerh | 240 | 95 | medium | Earthy, smooth, complex |

**Note**: Matcha has 0 brew time (whisked, not steeped) but kept in library for reference.

---

## Data Access Patterns

### Common Queries

**1. Get Active Timers**:
```sql
SELECT bs.*, tt.name as tea_name 
FROM BrewSession bs
JOIN TeaType tt ON bs.tea_type_id = tt.id
WHERE bs.status IN ('active', 'paused')
ORDER BY bs.start_time DESC;
```

**2. Get Tea Type with Effective Settings**:
```sql
SELECT 
    id, name, category,
    COALESCE(custom_brew_time, default_brew_time) as brew_time,
    COALESCE(custom_temp_c, default_temp_c) as temp_c
FROM TeaType
WHERE id = ?;
```

**3. Journal Entries with Stats**:
```sql
SELECT 
    je.*,
    tt.name as tea_name,
    tt.category
FROM JournalEntry je
JOIN TeaType tt ON je.tea_type_id = tt.id
ORDER BY je.created_at DESC
LIMIT ? OFFSET ?;
```

**4. Tea Type Statistics**:
```sql
SELECT 
    tt.name,
    COUNT(je.id) as entry_count,
    AVG(je.rating) as avg_rating,
    MAX(je.created_at) as last_tasted
FROM TeaType tt
LEFT JOIN JournalEntry je ON tt.id = je.tea_type_id
WHERE je.rating IS NOT NULL
GROUP BY tt.id
ORDER BY entry_count DESC;
```

---

## Constraints Summary

| Entity | Constraint | Enforcement |
|--------|-----------|-------------|
| TeaType | Name uniqueness | Database (UNIQUE) |
| TeaType | Valid category values | Database (CHECK) |
| TeaType | Temperature range (60-100°C) | Database (CHECK) |
| BrewSession | Valid status values | Database (CHECK) |
| BrewSession | Positive durations | Database (CHECK) |
| JournalEntry | Rating range (1-5) | Database (CHECK) |
| All FKs | Referential integrity | Database (FOREIGN KEY) |

**Application-Level Validation** (not enforced by DB):
- JournalEntry must have either `rating` or `notes` (or both)
- BrewSession in 'paused' status must have `paused_at` set
- BrewSession in 'completed'/'cancelled' must have `completed_at` set

---

## Migration Strategy

**Initial Schema**: Version 1 (defined above)

**Future Migrations** (if needed):
- Version 2: Add photo attachments to JournalEntry
- Version 3: Add tea blending feature (TeaBlend entity)
- Version 4: Add export/import functionality

Each migration will be versioned and tracked in a `schema_version` table.
