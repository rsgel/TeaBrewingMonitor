/**
 * Error Classes - Custom errors for better error handling
 * @module utils/errors
 */

/**
 * Database operation error
 */
export class DatabaseError extends Error {
  /**
   * @param {string} message - Error message
   * @param {string} query - SQL query that failed
   */
  constructor(message, query = '') {
    super(message);
    this.name = 'DatabaseError';
    this.query = query;
  }
}

/**
 * Validation error for user input
 */
export class ValidationError extends Error {
  /**
   * @param {string} message - Error message
   * @param {string} field - Field that failed validation
   */
  constructor(message, field = '') {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

/**
 * Entity not found error
 */
export class NotFoundError extends Error {
  /**
   * @param {string} entityType - Type of entity (e.g., 'TeaType', 'BrewSession')
   * @param {number|string} id - ID of missing entity
   */
  constructor(entityType, id) {
    super(`${entityType} with ID ${id} not found`);
    this.name = 'NotFoundError';
    this.entityType = entityType;
    this.id = id;
  }
}
