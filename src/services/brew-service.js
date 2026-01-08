/**
 * Brew Session Service - Business logic for brew sessions
 * @module services/brew-service
 */

import { selectObjects, execQuery, persistDB } from '../modules/db.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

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

/**
 * Start a new brew session
 * @param {number} teaTypeId
 * @param {number} durationSeconds
 * @param {number} waterTempC
 * @returns {Promise<number>} - Brew session ID
 */
export async function startBrewSession(teaTypeId, durationSeconds, waterTempC) {
  try {
    // Validate inputs
    if (durationSeconds <= 0) {
      throw new ValidationError('Duration must be positive', 'durationSeconds');
    }
    
    if (waterTempC < 60 || waterTempC > 100) {
      throw new ValidationError('Temperature must be between 60-100°C', 'waterTempC');
    }
    
    // Insert brew session
    const sessionId = execQuery(
      `INSERT INTO BrewSession 
       (tea_type_id, start_time, duration_seconds, status, water_temp_c)
       VALUES (?, datetime('now'), ?, 'active', ?)`,
      [teaTypeId, durationSeconds, waterTempC]
    );
    
    persistDB();
    return sessionId;
  } catch (error) {
    if (error instanceof ValidationError) throw error;
    throw new Error(`Failed to start brew session: ${error.message}`);
  }
}

/**
 * Pause a brew session
 * @param {number} sessionId
 * @returns {Promise<void>}
 */
export async function pauseBrewSession(sessionId) {
  try {
    const session = await getSessionById(sessionId);
    
    if (session.status !== 'active') {
      throw new ValidationError('Can only pause active sessions', 'status');
    }
    
    execQuery(
      `UPDATE BrewSession 
       SET status = 'paused', paused_at = datetime('now')
       WHERE id = ?`,
      [sessionId]
    );
    
    persistDB();
  } catch (error) {
    if (error instanceof ValidationError || error instanceof NotFoundError) throw error;
    throw new Error(`Failed to pause brew session: ${error.message}`);
  }
}

/**
 * Resume a brew session
 * @param {number} sessionId
 * @returns {Promise<void>}
 */
export async function resumeBrewSession(sessionId) {
  try {
    const session = await getSessionById(sessionId);
    
    if (session.status !== 'paused') {
      throw new ValidationError('Can only resume paused sessions', 'status');
    }
    
    // Calculate pause duration
    const pausedAt = new Date(session.paused_at).getTime();
    const now = Date.now();
    const pauseDuration = now - pausedAt;
    const newTotalPausedMs = session.total_paused_ms + pauseDuration;
    
    execQuery(
      `UPDATE BrewSession 
       SET status = 'active', paused_at = NULL, total_paused_ms = ?
       WHERE id = ?`,
      [newTotalPausedMs, sessionId]
    );
    
    persistDB();
  } catch (error) {
    if (error instanceof ValidationError || error instanceof NotFoundError) throw error;
    throw new Error(`Failed to resume brew session: ${error.message}`);
  }
}

/**
 * Complete a brew session
 * @param {number} sessionId
 * @param {number} actualDurationSeconds
 * @returns {Promise<void>}
 */
export async function completeBrewSession(sessionId, actualDurationSeconds) {
  try {
    await getSessionById(sessionId); // Verify exists
    
    execQuery(
      `UPDATE BrewSession 
       SET status = 'completed', 
           completed_at = datetime('now'),
           actual_duration_seconds = ?
       WHERE id = ?`,
      [actualDurationSeconds, sessionId]
    );
    
    persistDB();
  } catch (error) {
    if (error instanceof NotFoundError) throw error;
    throw new Error(`Failed to complete brew session: ${error.message}`);
  }
}

/**
 * Cancel a brew session
 * @param {number} sessionId
 * @returns {Promise<void>}
 */
export async function cancelBrewSession(sessionId) {
  try {
    await getSessionById(sessionId); // Verify exists
    
    execQuery(
      `UPDATE BrewSession 
       SET status = 'cancelled', completed_at = datetime('now')
       WHERE id = ?`,
      [sessionId]
    );
    
    persistDB();
  } catch (error) {
    if (error instanceof NotFoundError) throw error;
    throw new Error(`Failed to cancel brew session: ${error.message}`);
  }
}

/**
 * Get active brew sessions
 * @returns {Promise<Array<BrewSession>>}
 */
export async function getActiveSessions() {
  try {
    return selectObjects(
      `SELECT bs.*, tt.name as tea_name
       FROM BrewSession bs
       JOIN TeaType tt ON bs.tea_type_id = tt.id
       WHERE bs.status IN ('active', 'paused')
       ORDER BY bs.start_time DESC`
    );
  } catch (error) {
    throw new Error(`Failed to get active sessions: ${error.message}`);
  }
}

/**
 * Get brew session by ID
 * @param {number} sessionId
 * @returns {Promise<BrewSession|null>}
 */
export async function getSessionById(sessionId) {
  try {
    const results = selectObjects(
      `SELECT bs.*, tt.name as tea_name
       FROM BrewSession bs
       JOIN TeaType tt ON bs.tea_type_id = tt.id
       WHERE bs.id = ?`,
      [sessionId]
    );
    
    if (results.length === 0) {
      throw new NotFoundError('BrewSession', sessionId);
    }
    
    return results[0];
  } catch (error) {
    if (error instanceof NotFoundError) throw error;
    throw new Error(`Failed to get brew session: ${error.message}`);
  }
}
