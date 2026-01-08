/**
 * Database Module - SQLite via sql.js with localStorage persistence
 * @module modules/db
 */

import initSqlJs from 'sql.js';

/** @type {import('sql.js').Database} */
let db = null;

/**
 * Initialize the database and load from localStorage if exists
 * @returns {Promise<void>}
 */
export async function initDB() {
  try {
    const SQL = await initSqlJs({
      locateFile: file => `/sql-wasm.wasm`
    });

    // Try to restore from localStorage
    const saved = localStorage.getItem('teaDB');
    if (saved) {
      const data = new Uint8Array(JSON.parse(saved));
      db = new SQL.Database(data);
      console.warn('Database restored from localStorage');
    } else {
      db = new SQL.Database();
      createSchema();
      seedTeaTypes();
      persistDB();
      console.warn('New database created and seeded');
    }
  } catch (error) {
    throw new Error(`Database initialization failed: ${error.message}`);
  }
}

/**
 * Create database schema
 */
function createSchema() {
  const schema = `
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
  `;

  db.run(schema);
}

/**
 * Seed database with pre-loaded tea types
 */
function seedTeaTypes() {
  const teas = [
    {
      name: 'Green Tea',
      category: 'green',
      brew_time: 180,
      temp: 80,
      caffeine: 'medium',
      flavor: 'Grassy, vegetal, fresh',
      origin: 'China, Japan',
      description: 'Delicate tea with fresh, grassy notes. Minimal oxidation preserves natural antioxidants and gentle caffeine.'
    },
    {
      name: 'Black Tea',
      category: 'black',
      brew_time: 240,
      temp: 95,
      caffeine: 'high',
      flavor: 'Bold, malty, robust',
      origin: 'India, Sri Lanka, China',
      description: 'Fully oxidized tea with strong, malty flavor. Rich in caffeine and perfect for breakfast or afternoon tea.'
    },
    {
      name: 'White Tea',
      category: 'white',
      brew_time: 240,
      temp: 85,
      caffeine: 'low',
      flavor: 'Delicate, floral, subtle',
      origin: 'Fujian, China',
      description: 'Minimally processed tea with subtle, sweet notes. Gentle on the palate with low caffeine content.'
    },
    {
      name: 'Oolong Tea',
      category: 'oolong',
      brew_time: 210,
      temp: 90,
      caffeine: 'medium',
      flavor: 'Complex, fruity, floral',
      origin: 'Taiwan, Fujian China',
      description: 'Semi-oxidized tea with complex flavor profile. Ranges from light and floral to dark and roasted.'
    },
    {
      name: 'Herbal Tea',
      category: 'herbal',
      brew_time: 300,
      temp: 100,
      caffeine: 'none',
      flavor: 'Varies by blend',
      origin: 'Worldwide',
      description: 'Caffeine-free infusions of herbs, flowers, and spices. Diverse flavors from calming to invigorating.'
    },
    {
      name: 'Earl Grey',
      category: 'black',
      brew_time: 240,
      temp: 95,
      caffeine: 'high',
      flavor: 'Citrus, bergamot, bold',
      origin: 'England (blend)',
      description: 'Classic black tea infused with bergamot oil. Distinctive citrus aroma with bold tea base.'
    },
    {
      name: 'Chamomile',
      category: 'herbal',
      brew_time: 300,
      temp: 100,
      caffeine: 'none',
      flavor: 'Floral, apple-like, calming',
      origin: 'Europe, North Africa',
      description: 'Soothing herbal infusion from chamomile flowers. Known for relaxing properties and gentle apple flavor.'
    },
    {
      name: 'Jasmine Green',
      category: 'green',
      brew_time: 180,
      temp: 80,
      caffeine: 'medium',
      flavor: 'Jasmine, sweet, aromatic',
      origin: 'Fujian, China',
      description: 'Green tea scented with jasmine blossoms. Fragrant floral notes complement fresh green tea base.'
    },
    {
      name: 'Matcha',
      category: 'green',
      brew_time: 30,
      temp: 80,
      caffeine: 'high',
      flavor: 'Umami, grassy, rich',
      origin: 'Japan',
      description: 'Finely ground green tea powder whisked into water. Concentrated flavor and caffeine with ceremonial tradition.'
    },
    {
      name: 'Pu-erh',
      category: 'puerh',
      brew_time: 240,
      temp: 95,
      caffeine: 'medium',
      flavor: 'Earthy, smooth, complex',
      origin: 'Yunnan, China',
      description: 'Aged and fermented tea with deep, earthy character. Develops complexity over years of careful aging.'
    }
  ];

  const insertStmt = `
    INSERT INTO TeaType 
    (name, category, default_brew_time, default_temp_c, caffeine_level, flavor_profile, origin, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  teas.forEach(tea => {
    db.run(insertStmt, [
      tea.name,
      tea.category,
      tea.brew_time,
      tea.temp,
      tea.caffeine,
      tea.flavor,
      tea.origin,
      tea.description
    ]);
  });

  // Initialize default user preferences
  const prefs = [
    ['notifications_enabled', 'true'],
    ['temperature_unit', 'celsius'],
    ['timer_sound', 'bell'],
    ['onboarding_completed', 'false']
  ];

  prefs.forEach(([key, value]) => {
    db.run('INSERT INTO UserPreference (key, value) VALUES (?, ?)', [key, value]);
  });
}

/**
 * Execute a SQL query that modifies data (INSERT, UPDATE, DELETE)
 * @param {string} sql - SQL query with ? placeholders
 * @param {Array<any>} params - Parameter values
 * @returns {number} - Last inserted row ID or affected row count
 */
export function execQuery(sql, params = []) {
  if (!db) throw new Error('Database not initialized. Call initDB() first.');
  try {
    db.run(sql, params);
    const result = db.exec('SELECT last_insert_rowid() as id');
    return result[0]?.values[0]?.[0] || 0;
  } catch (error) {
    throw new Error(`Query execution failed: ${error.message}\nSQL: ${sql}`);
  }
}

/**
 * Execute a SQL query that returns data (SELECT)
 * @param {string} sql - SQL query with ? placeholders
 * @param {Array<any>} params - Parameter values
 * @returns {Array<Array<any>>} - Result rows as arrays
 */
export function selectQuery(sql, params = []) {
  if (!db) throw new Error('Database not initialized. Call initDB() first.');
  try {
    const result = db.exec(sql, params);
    return result[0]?.values || [];
  } catch (error) {
    throw new Error(`Query execution failed: ${error.message}\nSQL: ${sql}`);
  }
}

/**
 * Execute a SQL query and return results as objects
 * @param {string} sql - SQL query with ? placeholders
 * @param {Array<any>} params - Parameter values
 * @returns {Array<Object>} - Result rows as objects
 */
export function selectObjects(sql, params = []) {
  if (!db) throw new Error('Database not initialized. Call initDB() first.');
  try {
    const result = db.exec(sql, params);
    if (!result[0]) return [];
    
    const columns = result[0].columns;
    const values = result[0].values;
    
    return values.map(row => {
      const obj = {};
      columns.forEach((col, i) => {
        obj[col] = row[i];
      });
      return obj;
    });
  } catch (error) {
    throw new Error(`Query execution failed: ${error.message}\nSQL: ${sql}`);
  }
}

/**
 * Persist database to localStorage
 * @returns {void}
 */
export function persistDB() {
  if (!db) throw new Error('Database not initialized. Call initDB() first.');
  try {
    const data = db.export();
    localStorage.setItem('teaDB', JSON.stringify(Array.from(data)));
  } catch (error) {
    throw new Error(`Database persistence failed: ${error.message}`);
  }
}

/**
 * Get database instance for raw access (use sparingly)
 * @returns {import('sql.js').Database} - sql.js Database instance
 */
export function getDB() {
  if (!db) throw new Error('Database not initialized. Call initDB() first.');
  return db;
}
