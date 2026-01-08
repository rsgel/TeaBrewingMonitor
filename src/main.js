/**
 * Main Application Entry Point
 * @module main
 */

import { initDB } from './modules/db.js';
import { requestPermission } from './modules/notifications.js';
import { TeaSelector } from './components/tea-selector.js';
import { TimerDisplay } from './components/timer-display.js';

// Global instances
let teaSelector = null;
let timerDisplay = null;

/**
 * Initialize the application
 */
async function init() {
  try {
    // Show loading state
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = '<div class="loading-container"><div class="loading"></div><p>Initializing Tea Brewing Companion...</p></div>';
    
    // Initialize database
    console.warn('Initializing database...');
    await initDB();
    console.warn('Database initialized successfully');
    
    // Request notification permission
    const permission = await requestPermission();
    if (permission === 'granted') {
      console.warn('Notification permission granted');
    } else {
      console.warn('Notification permission denied or not supported');
    }
    
    // Load timer view by default
    await loadTimerView();
    
    // Setup navigation
    setupNavigation();
    
  } catch (error) {
    console.error('Application initialization failed:', error);
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
      <div class="error-container">
        <h2>Initialization Error</h2>
        <p>Failed to start the Tea Brewing Companion:</p>
        <pre>${error.message}</pre>
        <button class="tea-button" onclick="location.reload()">Retry</button>
      </div>
    `;
  }
}

/**
 * Setup navigation between views
 */
function setupNavigation() {
  const navButtons = document.querySelectorAll('.nav-button');
  
  navButtons.forEach(button => {
    button.addEventListener('click', async (e) => {
      const view = e.target.dataset.view;
      
      // Update active state
      navButtons.forEach(btn => btn.classList.remove('active'));
      e.target.classList.add('active');
      
      // Load corresponding view
      switch(view) {
      case 'timer':
        await loadTimerView();
        break;
      case 'journal':
        loadJournalView();
        break;
      case 'library':
        loadLibraryView();
        break;
      case 'settings':
        loadSettingsView();
        break;
      }
    });
  });
}

/**
 * Load timer view
 */
async function loadTimerView() {
  try {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
      <div class="timer-view fade-in">
        <h2>Brew Your Perfect Cup</h2>
        <div class="tea-selection-panel" id="tea-selector-container"></div>
        <div id="timer-display-container"></div>
      </div>
    `;
    
    // Initialize tea selector
    teaSelector = new TeaSelector('tea-selector-container');
    await teaSelector.init();
    
    // Initialize timer display
    timerDisplay = new TimerDisplay('timer-display-container');
    
    // Connect tea selection to timer
    teaSelector.onSelect((tea) => {
      timerDisplay.startTimer(tea);
    });
  } catch (error) {
    console.error('Failed to load timer view:', error);
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
      <div class="error-container">
        <h2>Failed to Load Timer</h2>
        <p>${error.message}</p>
        <button class="tea-button" onclick="location.reload()">Retry</button>
      </div>
    `;
  }
}

/**
 * Load journal view
 */
function loadJournalView() {
  const mainContent = document.getElementById('main-content');
  mainContent.innerHTML = `
    <div class="journal-view fade-in">
      <h2>Tea Tasting Journal</h2>
      <p>Record and review your tea experiences</p>
      <p class="placeholder-text">📔 Journal feature coming soon...</p>
    </div>
  `;
}

/**
 * Load library view
 */
function loadLibraryView() {
  const mainContent = document.getElementById('main-content');
  mainContent.innerHTML = `
    <div class="library-view fade-in">
      <h2>Tea Library</h2>
      <p>Discover different tea varieties and brewing tips</p>
      <p class="placeholder-text">📚 Library feature coming soon...</p>
    </div>
  `;
}

/**
 * Load settings view
 */
function loadSettingsView() {
  const mainContent = document.getElementById('main-content');
  mainContent.innerHTML = `
    <div class="settings-view fade-in">
      <h2>Settings</h2>
      <p>Customize your tea brewing experience</p>
      <p class="placeholder-text">⚙️ Settings feature coming soon...</p>
    </div>
  `;
}

// Add some CSS for loading and placeholder states
const style = document.createElement('style');
style.textContent = `
  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 300px;
    gap: var(--space-lg);
  }
  
  .error-container {
    text-align: center;
    padding: var(--space-2xl);
  }
  
  .error-container h2 {
    color: var(--tea-rust);
    margin-bottom: var(--space-md);
  }
  
  .error-container pre {
    background: var(--tea-cream);
    padding: var(--space-md);
    border-radius: 4px;
    border: 2px solid var(--tea-brown);
    margin: var(--space-lg) 0;
    text-align: left;
    overflow-x: auto;
  }
  
  .placeholder-text {
    font-size: 1.5rem;
    color: var(--tea-brown);
    opacity: 0.6;
    text-align: center;
    margin-top: var(--space-2xl);
  }
  
  .timer-view, .journal-view, .library-view, .settings-view {
    text-align: center;
  }
  
  .timer-view h2, .journal-view h2, .library-view h2, .settings-view h2 {
    font-family: var(--font-serif);
    font-size: 2rem;
    color: var(--tea-brown);
    margin-bottom: var(--space-md);
  }
`;
document.head.appendChild(style);

// Start the application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
