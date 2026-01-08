/**
 * Timer Display Component - Countdown timer UI with controls
 * @module components/timer-display
 */

import { BrewTimer, TimerManager } from '../modules/timer.js';
import { createElement } from '../utils/dom.js';
import { formatTime } from '../utils/format.js';
import { notifyTimerComplete, playAlert, getPermissionStatus } from '../modules/notifications.js';
import { startBrewSession, completeBrewSession, pauseBrewSession, resumeBrewSession, cancelBrewSession } from '../services/brew-service.js';

export class TimerDisplay {
  /**
   * @param {string} containerId - Container element ID
   */
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.timerManager = new TimerManager();
    this.activeTimers = new Map(); // Map of timerId -> {element, sessionId, unsubscribes}
  }

  /**
   * Start a new timer for a tea
   * @param {Object} tea - Tea type object
   * @returns {Promise<void>}
   */
  async startTimer(tea) {
    try {
      const brewTime = tea.custom_brew_time || tea.default_brew_time;
      const temp = tea.custom_temp_c || tea.default_temp_c;
      const durationMs = brewTime * 1000;
      
      // Create brew session in database
      const sessionId = await startBrewSession(tea.id, brewTime, temp);
      
      // Create timer
      const timerId = this.timerManager.createTimer(
        durationMs,
        tea.name,
        tea.id,
        sessionId
      );
      
      const timer = this.timerManager.getTimer(timerId);
      
      // Create UI element
      const timerElement = this.createTimerElement(timerId, tea.name, durationMs);
      this.container.appendChild(timerElement);
      
      // Setup callbacks
      const unsubscribeTick = timer.onTick((remainingMs) => {
        this.updateTimerDisplay(timerId, remainingMs);
      });
      
      const unsubscribeComplete = timer.onComplete(async () => {
        await this.handleTimerComplete(timerId, sessionId, tea.name);
      });
      
      this.activeTimers.set(timerId, {
        element: timerElement,
        sessionId,
        unsubscribes: [unsubscribeTick, unsubscribeComplete]
      });
      
      // Start the timer
      timer.start();
      
    } catch (error) {
      console.error('Failed to start timer:', error);
      alert(`Failed to start timer: ${error.message}`);
    }
  }

  /**
   * Create timer element
   * @param {string} timerId
   * @param {string} teaName
   * @param {number} durationMs
   * @returns {HTMLElement}
   */
  createTimerElement(timerId, teaName, durationMs) {
    const timerCard = createElement('div', {
      className: 'timer-card tea-card',
      dataset: { timerId }
    });
    
    const timerDial = createElement('div', { className: 'timer-dial' }, [
      createElement('div', { className: 'timer-tea-name' }, [teaName]),
      createElement('div', { 
        className: 'timer-digits',
        dataset: { digits: '' }
      }, [formatTime(durationMs)]),
      createElement('div', { 
        className: 'timer-status',
        dataset: { status: '' }
      }, ['Brewing...'])
    ]);
    
    const controls = createElement('div', { className: 'timer-controls' }, [
      createElement('button', {
        className: 'tea-button timer-button timer-button-pause',
        dataset: { action: 'pause', timerId }
      }, ['Pause']),
      createElement('button', {
        className: 'tea-button timer-button timer-button-stop',
        dataset: { action: 'stop', timerId }
      }, ['Stop'])
    ]);
    
    const closeBtn = createElement('button', {
      className: 'timer-card-close',
      dataset: { action: 'close', timerId }
    }, ['×']);
    
    timerCard.appendChild(closeBtn);
    timerCard.appendChild(timerDial);
    timerCard.appendChild(controls);
    
    // Add event listeners
    controls.addEventListener('click', (e) => this.handleControlClick(e));
    closeBtn.addEventListener('click', (e) => this.handleControlClick(e));
    
    return timerCard;
  }

  /**
   * Update timer display
   * @param {string} timerId
   * @param {number} remainingMs
   */
  updateTimerDisplay(timerId, remainingMs) {
    const timerData = this.activeTimers.get(timerId);
    if (!timerData) return;
    
    const digitsEl = timerData.element.querySelector('[data-digits]');
    if (digitsEl) {
      digitsEl.textContent = formatTime(remainingMs);
    }
  }

  /**
   * Handle timer completion
   * @param {string} timerId
   * @param {number} sessionId
   * @param {string} teaName
   */
  async handleTimerComplete(timerId, sessionId, teaName) {
    const timerData = this.activeTimers.get(timerId);
    if (!timerData) return;
    
    try {
      // Mark session as complete
      const timer = this.timerManager.getTimer(timerId);
      const actualDuration = Math.floor((timer.durationMs - timer.totalPausedMs) / 1000);
      await completeBrewSession(sessionId, actualDuration);
      
      // Update UI
      const dial = timerData.element.querySelector('.timer-dial');
      dial.classList.add('completed');
      
      const statusEl = timerData.element.querySelector('[data-status]');
      if (statusEl) {
        statusEl.textContent = 'Ready! ☕';
      }
      
      // Show notification and play alert
      if (getPermissionStatus() === 'granted') {
        notifyTimerComplete(teaName);
      }
      playAlert('bell');
      
      // Update controls
      const controls = timerData.element.querySelector('.timer-controls');
      controls.innerHTML = '';
      controls.appendChild(createElement('button', {
        className: 'tea-button timer-button timer-button-reset',
        dataset: { action: 'close', timerId }
      }, ['Dismiss']));
      
    } catch (error) {
      console.error('Error completing timer:', error);
    }
  }

  /**
   * Handle control button clicks
   * @param {Event} e
   */
  async handleControlClick(e) {
    const button = e.target.closest('[data-action]');
    if (!button) return;
    
    const action = button.dataset.action;
    const timerId = button.dataset.timerId;
    const timer = this.timerManager.getTimer(timerId);
    const timerData = this.activeTimers.get(timerId);
    
    if (!timer || !timerData) return;
    
    try {
      switch(action) {
      case 'pause':
        if (timer.isActive()) {
          timer.pause();
          await pauseBrewSession(timerData.sessionId);
          button.textContent = 'Resume';
          button.classList.remove('timer-button-pause');
          button.classList.add('timer-button-start');
          button.dataset.action = 'resume';
          
          const statusEl = timerData.element.querySelector('[data-status]');
          if (statusEl) statusEl.textContent = 'Paused';
        }
        break;
          
      case 'resume':
        if (timer.isPaused()) {
          timer.resume();
          await resumeBrewSession(timerData.sessionId);
          button.textContent = 'Pause';
          button.classList.remove('timer-button-start');
          button.classList.add('timer-button-pause');
          button.dataset.action = 'pause';
          
          const statusEl = timerData.element.querySelector('[data-status]');
          if (statusEl) statusEl.textContent = 'Brewing...';
        }
        break;
          
      case 'stop':
        timer.stop();
        await cancelBrewSession(timerData.sessionId);
        this.removeTimer(timerId);
        break;
          
      case 'close':
        this.removeTimer(timerId);
        break;
      }
    } catch (error) {
      console.error('Error handling timer control:', error);
      alert(`Error: ${error.message}`);
    }
  }

  /**
   * Remove timer from display
   * @param {string} timerId
   */
  removeTimer(timerId) {
    const timerData = this.activeTimers.get(timerId);
    if (!timerData) return;
    
    // Unsubscribe from callbacks
    timerData.unsubscribes.forEach(unsub => unsub());
    
    // Remove from DOM
    timerData.element.remove();
    
    // Remove from manager and map
    this.timerManager.removeTimer(timerId);
    this.activeTimers.delete(timerId);
  }

  /**
   * Clear all timers
   */
  clearAll() {
    this.activeTimers.forEach((_, timerId) => {
      this.removeTimer(timerId);
    });
  }
}
