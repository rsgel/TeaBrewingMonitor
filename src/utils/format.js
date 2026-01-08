/**
 * Formatting Utilities - Time, date, and number formatting
 * @module utils/format
 */

/**
 * Format milliseconds as MM:SS
 * @param {number} ms - Milliseconds
 * @returns {string} - Formatted time (e.g., "03:45")
 */
export function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Format milliseconds as MM:SS with decimal seconds
 * @param {number} ms - Milliseconds
 * @returns {string} - Formatted time (e.g., "03:45.2")
 */
export function formatTimeDecimal(ms) {
  const totalSeconds = ms / 1000;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds % 60).toFixed(1);
  return `${minutes}:${seconds.padStart(4, '0')}`;
}

/**
 * Format seconds as readable duration
 * @param {number} seconds - Total seconds
 * @returns {string} - Formatted duration (e.g., "3 minutes", "2.5 minutes")
 */
export function formatDuration(seconds) {
  const minutes = seconds / 60;
  if (minutes >= 1) {
    return minutes % 1 === 0 
      ? `${minutes} minute${minutes !== 1 ? 's' : ''}`
      : `${minutes.toFixed(1)} minutes`;
  }
  return `${seconds} second${seconds !== 1 ? 's' : ''}`;
}

/**
 * Format temperature with unit
 * @param {number} tempC - Temperature in Celsius
 * @param {string} unit - 'celsius' or 'fahrenheit'
 * @returns {string} - Formatted temperature (e.g., "80°C", "176°F")
 */
export function formatTemperature(tempC, unit = 'celsius') {
  if (unit === 'fahrenheit') {
    const tempF = (tempC * 9/5) + 32;
    return `${Math.round(tempF)}°F`;
  }
  return `${tempC}°C`;
}

/**
 * Format date as relative time (e.g., "2 days ago", "just now")
 * @param {string|Date} date - Date to format
 * @returns {string} - Relative time string
 */
export function formatRelativeTime(date) {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now - d;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffSeconds < 60) return 'just now';
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  
  return d.toLocaleDateString();
}

/**
 * Format date as localized string
 * @param {string|Date} date - Date to format
 * @param {string} format - 'short', 'medium', or 'long'
 * @returns {string} - Formatted date
 */
export function formatDate(date, format = 'medium') {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  const options = {
    short: { month: 'numeric', day: 'numeric', year: '2-digit' },
    medium: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { month: 'long', day: 'numeric', year: 'numeric' }
  };
  
  return d.toLocaleDateString(undefined, options[format] || options.medium);
}

/**
 * Format rating as stars
 * @param {number} rating - Rating from 1-5
 * @returns {string} - Star string (e.g., "★★★★☆")
 */
export function formatStars(rating) {
  if (!rating || rating < 1 || rating > 5) return '☆☆☆☆☆';
  const filled = '★'.repeat(rating);
  const empty = '☆'.repeat(5 - rating);
  return filled + empty;
}

/**
 * Pluralize word based on count
 * @param {number} count - Count
 * @param {string} singular - Singular form
 * @param {string} plural - Plural form (optional, adds 's' if not provided)
 * @returns {string} - Pluralized string with count
 */
export function pluralize(count, singular, plural = null) {
  const word = count === 1 ? singular : (plural || singular + 's');
  return `${count} ${word}`;
}
