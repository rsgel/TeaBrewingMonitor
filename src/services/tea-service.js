/**
 * Tea Service - Business logic for tea types
 * @module services/tea-service
 */

import { selectObjects, execQuery, persistDB } from '../modules/db.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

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

/**
 * Get all tea types
 * @param {string} [category] - Optional category filter
 * @returns {Promise<Array<TeaType>>}
 */
export async function getAllTeaTypes(category = null) {
  try {
    let sql = 'SELECT * FROM TeaType WHERE 1=1';
    const params = [];
    
    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    
    sql += ' ORDER BY name ASC';
    
    return selectObjects(sql, params);
  } catch (error) {
    throw new Error(`Failed to get tea types: ${error.message}`);
  }
}

/**
 * Get tea type by ID
 * @param {number} id
 * @returns {Promise<TeaType|null>}
 */
export async function getTeaTypeById(id) {
  try {
    const results = selectObjects(
      'SELECT * FROM TeaType WHERE id = ?',
      [id]
    );
    
    if (results.length === 0) {
      throw new NotFoundError('TeaType', id);
    }
    
    return results[0];
  } catch (error) {
    if (error instanceof NotFoundError) throw error;
    throw new Error(`Failed to get tea type: ${error.message}`);
  }
}

/**
 * Get effective brewing parameters (custom or default)
 * @param {number} teaTypeId
 * @returns {Promise<{brewTime: number, temperature: number}>}
 */
export async function getBrewingParams(teaTypeId) {
  try {
    const tea = await getTeaTypeById(teaTypeId);
    
    return {
      brewTime: tea.custom_brew_time || tea.default_brew_time,
      temperature: tea.custom_temp_c || tea.default_temp_c
    };
  } catch (error) {
    throw new Error(`Failed to get brewing parameters: ${error.message}`);
  }
}

/**
 * Update custom brewing parameters
 * @param {number} teaTypeId
 * @param {number} [customBrewTime] - Custom brew time in seconds (or null to reset)
 * @param {number} [customTempC] - Custom temperature in Celsius (or null to reset)
 * @returns {Promise<void>}
 */
export async function updateCustomParams(teaTypeId, customBrewTime = null, customTempC = null) {
  try {
    // Validate inputs
    if (customBrewTime !== null && customBrewTime <= 0) {
      throw new ValidationError('Brew time must be positive', 'customBrewTime');
    }
    
    if (customTempC !== null && (customTempC < 60 || customTempC > 100)) {
      throw new ValidationError('Temperature must be between 60-100°C', 'customTempC');
    }
    
    // Verify tea type exists
    await getTeaTypeById(teaTypeId);
    
    // Update custom parameters
    execQuery(
      'UPDATE TeaType SET custom_brew_time = ?, custom_temp_c = ? WHERE id = ?',
      [customBrewTime, customTempC, teaTypeId]
    );
    
    persistDB();
  } catch (error) {
    if (error instanceof ValidationError || error instanceof NotFoundError) throw error;
    throw new Error(`Failed to update custom parameters: ${error.message}`);
  }
}

/**
 * Reset tea type to defaults
 * @param {number} teaTypeId
 * @returns {Promise<void>}
 */
export async function resetToDefaults(teaTypeId) {
  try {
    // Verify tea type exists
    await getTeaTypeById(teaTypeId);
    
    execQuery(
      'UPDATE TeaType SET custom_brew_time = NULL, custom_temp_c = NULL WHERE id = ?',
      [teaTypeId]
    );
    
    persistDB();
  } catch (error) {
    if (error instanceof NotFoundError) throw error;
    throw new Error(`Failed to reset to defaults: ${error.message}`);
  }
}

/**
 * Search tea types by name or flavor
 * @param {string} query - Search query
 * @returns {Promise<Array<TeaType>>}
 */
export async function searchTeaTypes(query) {
  try {
    if (!query || query.trim().length === 0) {
      return getAllTeaTypes();
    }
    
    const searchTerm = `%${query}%`;
    return selectObjects(
      `SELECT * FROM TeaType 
       WHERE name LIKE ? OR flavor_profile LIKE ? 
       ORDER BY name ASC`,
      [searchTerm, searchTerm]
    );
  } catch (error) {
    throw new Error(`Failed to search tea types: ${error.message}`);
  }
}
