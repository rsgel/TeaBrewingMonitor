/**
 * Timer Module - Timestamp-based countdown timers for tea brewing
 * @module modules/timer
 */

/**
 * Timer class for brewing countdown
 */
export class BrewTimer {
  /**
   * @param {number} durationMs - Duration in milliseconds
   * @param {string} teaType - Tea type name
   * @param {number} teaTypeId - Tea type database ID
   * @param {number} brewSessionId - Brew session database ID
   */
  constructor(durationMs, teaType, teaTypeId, brewSessionId) {
    this.durationMs = durationMs;
    this.teaType = teaType;
    this.teaTypeId = teaTypeId;
    this.brewSessionId = brewSessionId;
    this.startTime = null;
    this.pausedAt = null;
    this.totalPausedMs = 0;
    this.status = 'inactive'; // 'inactive', 'active', 'paused', 'completed'
    this.tickCallbacks = [];
    this.completeCallbacks = [];
    this.rafId = null;
  }

  /**
   * Start the timer
   * @returns {void}
   */
  start() {
    if (this.status === 'active') return;
    
    this.startTime = performance.now();
    this.status = 'active';
    this._startTicking();
  }

  /**
   * Pause the timer
   * @returns {void}
   */
  pause() {
    if (this.status !== 'active') return;
    
    this.pausedAt = performance.now();
    this.status = 'paused';
    this._stopTicking();
  }

  /**
   * Resume the timer
   * @returns {void}
   */
  resume() {
    if (this.status !== 'paused') return;
    
    const pauseDuration = performance.now() - this.pausedAt;
    this.totalPausedMs += pauseDuration;
    this.pausedAt = null;
    this.status = 'active';
    this._startTicking();
  }

  /**
   * Stop the timer (cancels it)
   * @returns {void}
   */
  stop() {
    this.status = 'cancelled';
    this._stopTicking();
  }

  /**
   * Get remaining time in milliseconds
   * @returns {number}
   */
  getRemainingMs() {
    if (this.status === 'inactive') return this.durationMs;
    if (this.status === 'paused') {
      const elapsed = this.pausedAt - this.startTime - this.totalPausedMs;
      return Math.max(0, this.durationMs - elapsed);
    }
    if (this.status === 'completed' || this.status === 'cancelled') return 0;
    
    const elapsed = performance.now() - this.startTime - this.totalPausedMs;
    return Math.max(0, this.durationMs - elapsed);
  }

  /**
   * Check if timer is active
   * @returns {boolean}
   */
  isActive() {
    return this.status === 'active';
  }

  /**
   * Check if timer is paused
   * @returns {boolean}
   */
  isPaused() {
    return this.status === 'paused';
  }

  /**
   * Register callback for tick updates (60fps)
   * @param {function(number): void} callback - Called with remaining ms
   * @returns {function(): void} - Unsubscribe function
   */
  onTick(callback) {
    this.tickCallbacks.push(callback);
    return () => {
      this.tickCallbacks = this.tickCallbacks.filter(cb => cb !== callback);
    };
  }

  /**
   * Register callback for completion
   * @param {function(): void} callback - Called when timer completes
   * @returns {function(): void} - Unsubscribe function
   */
  onComplete(callback) {
    this.completeCallbacks.push(callback);
    return () => {
      this.completeCallbacks = this.completeCallbacks.filter(cb => cb !== callback);
    };
  }

  /**
   * Start RAF ticking loop
   * @private
   */
  _startTicking() {
    const tick = () => {
      const remaining = this.getRemainingMs();
      
      // Notify tick callbacks
      this.tickCallbacks.forEach(cb => cb(remaining));
      
      // Check for completion
      if (remaining <= 0 && this.status === 'active') {
        this.status = 'completed';
        this.completeCallbacks.forEach(cb => cb());
        this._stopTicking();
        return;
      }
      
      if (this.status === 'active') {
        this.rafId = requestAnimationFrame(tick);
      }
    };
    
    this.rafId = requestAnimationFrame(tick);
  }

  /**
   * Stop RAF ticking loop
   * @private
   */
  _stopTicking() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}

/**
 * Timer manager for multiple simultaneous timers
 */
export class TimerManager {
  constructor() {
    /** @type {Map<string, BrewTimer>} */
    this.timers = new Map();
    this.nextId = 1;
  }

  /**
   * Create and start a new timer
   * @param {number} durationMs - Duration in milliseconds
   * @param {string} teaType - Tea type name
   * @param {number} teaTypeId - Tea type database ID
   * @param {number} brewSessionId - Database session ID
   * @returns {string} - Timer ID
   */
  createTimer(durationMs, teaType, teaTypeId, brewSessionId) {
    const timerId = `timer-${this.nextId++}`;
    const timer = new BrewTimer(durationMs, teaType, teaTypeId, brewSessionId);
    this.timers.set(timerId, timer);
    return timerId;
  }

  /**
   * Get timer by ID
   * @param {string} timerId
   * @returns {BrewTimer|null}
   */
  getTimer(timerId) {
    return this.timers.get(timerId) || null;
  }

  /**
   * Remove timer by ID
   * @param {string} timerId
   * @returns {void}
   */
  removeTimer(timerId) {
    const timer = this.timers.get(timerId);
    if (timer) {
      timer.stop();
      this.timers.delete(timerId);
    }
  }

  /**
   * Get all active timers
   * @returns {Map<string, BrewTimer>}
   */
  getAllTimers() {
    return new Map(this.timers);
  }

  /**
   * Restore timers from database on app load
   * @param {Function} getActiveSessions - Function to fetch active brew sessions
   * @returns {Promise<void>}
   */
  async restoreTimers(getActiveSessions) {
    try {
      const sessions = await getActiveSessions();
      
      sessions.forEach(session => {
        const startTime = new Date(session.start_time).getTime();
        const now = Date.now();
        const elapsed = now - startTime - session.total_paused_ms;
        const durationMs = session.duration_seconds * 1000;
        const remaining = durationMs - elapsed;
        
        if (remaining > 0 && session.status === 'active') {
          const timerId = this.createTimer(
            remaining,
            session.tea_name,
            session.tea_type_id,
            session.id
          );
          const timer = this.getTimer(timerId);
          timer.start();
        }
      });
    } catch (error) {
      console.error('Failed to restore timers:', error);
    }
  }
}
