/**
 * Tea Selector Component - Display and select tea types
 * @module components/tea-selector
 */

import { getAllTeaTypes } from '../services/tea-service.js';
import { createElement } from '../utils/dom.js';
import { formatDuration, formatTemperature } from '../utils/format.js';

export class TeaSelector {
  /**
   * @param {string} containerId - Container element ID
   */
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.teas = [];
    this.onSelectCallback = null;
  }

  /**
   * Initialize and render the selector
   * @returns {Promise<void>}
   */
  async init() {
    try {
      this.teas = await getAllTeaTypes();
      this.render();
    } catch (error) {
      console.error('Failed to initialize tea selector:', error);
      this.container.innerHTML = '<p class="error-text">Failed to load tea types</p>';
    }
  }

  /**
   * Render the tea selector
   */
  render() {
    this.container.innerHTML = '';
    
    const title = createElement('h3', { 
      className: 'tea-selector-title' 
    }, ['Select Your Tea']);
    
    const grid = createElement('div', { 
      className: 'tea-grid' 
    });
    
    this.teas.forEach(tea => {
      const brewTime = tea.custom_brew_time || tea.default_brew_time;
      const temp = tea.custom_temp_c || tea.default_temp_c;
      
      const teaCard = createElement('div', {
        className: 'tea-card clickable',
        dataset: { teaId: tea.id }
      }, [
        createElement('div', { className: 'tea-card-header' }, [
          createElement('h4', { className: 'tea-name' }, [tea.name]),
          createElement('span', { 
            className: `tea-category tea-category-${tea.category}` 
          }, [tea.category])
        ]),
        createElement('div', { className: 'tea-info' }, [
          createElement('div', { className: 'tea-info-item' }, [
            createElement('span', { className: 'tea-info-label' }, ['⏱️ ']),
            createElement('span', {}, [formatDuration(brewTime)])
          ]),
          createElement('div', { className: 'tea-info-item' }, [
            createElement('span', { className: 'tea-info-label' }, ['🌡️ ']),
            createElement('span', {}, [formatTemperature(temp)])
          ]),
          tea.caffeine_level ? createElement('div', { className: 'tea-info-item' }, [
            createElement('span', { className: 'tea-info-label' }, ['☕ ']),
            createElement('span', { 
              className: `caffeine-badge caffeine-${tea.caffeine_level}` 
            }, [tea.caffeine_level])
          ]) : null
        ].filter(Boolean)),
        tea.flavor_profile ? createElement('p', { 
          className: 'tea-flavor' 
        }, [tea.flavor_profile]) : null
      ].filter(Boolean));
      
      teaCard.addEventListener('click', () => this.selectTea(tea));
      grid.appendChild(teaCard);
    });
    
    this.container.appendChild(title);
    this.container.appendChild(grid);
    
    // Add styles if not already added
    this.injectStyles();
  }

  /**
   * Handle tea selection
   * @param {Object} tea - Selected tea type
   */
  selectTea(tea) {
    if (this.onSelectCallback) {
      this.onSelectCallback(tea);
    }
  }

  /**
   * Register callback for tea selection
   * @param {Function} callback - Callback function
   */
  onSelect(callback) {
    this.onSelectCallback = callback;
  }

  /**
   * Inject component styles
   */
  injectStyles() {
    if (document.getElementById('tea-selector-styles')) return;
    
    const style = createElement('style', { id: 'tea-selector-styles' });
    style.textContent = `
      .tea-selector-title {
        font-family: var(--font-serif);
        font-size: 1.5rem;
        color: var(--tea-brown);
        text-align: center;
        margin-bottom: var(--space-lg);
      }
      
      .tea-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: var(--space-lg);
        margin-bottom: var(--space-xl);
      }
      
      .tea-card.clickable {
        cursor: pointer;
        transition: all var(--transition-fast);
      }
      
      .tea-card.clickable:hover {
        transform: translateY(-4px);
        box-shadow: var(--shadow-lg);
      }
      
      .tea-card.clickable:active {
        transform: translateY(0);
      }
      
      .tea-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: var(--space-md);
      }
      
      .tea-name {
        font-family: var(--font-serif);
        font-size: 1.25rem;
        color: var(--tea-rust);
        margin: 0;
      }
      
      .tea-category {
        font-family: var(--font-mono);
        font-size: 0.75rem;
        text-transform: uppercase;
        padding: var(--space-xs) var(--space-sm);
        border-radius: 4px;
        background: var(--tea-gold);
        color: var(--tea-brown);
      }
      
      .tea-info {
        display: flex;
        flex-direction: column;
        gap: var(--space-xs);
        margin-bottom: var(--space-sm);
      }
      
      .tea-info-item {
        display: flex;
        align-items: center;
        gap: var(--space-xs);
        font-size: 0.9rem;
        color: var(--tea-charcoal);
      }
      
      .tea-info-label {
        font-weight: bold;
      }
      
      .caffeine-badge {
        padding: 2px 6px;
        border-radius: 3px;
        font-size: 0.75rem;
        text-transform: capitalize;
      }
      
      .caffeine-none { background: #e5e7eb; color: #6b7280; }
      .caffeine-low { background: #fef3c7; color: #92400e; }
      .caffeine-medium { background: #fed7aa; color: #9a3412; }
      .caffeine-high { background: #fecaca; color: #991b1b; }
      
      .tea-flavor {
        font-style: italic;
        font-size: 0.85rem;
        color: var(--tea-brown);
        opacity: 0.8;
        margin: 0;
      }
      
      @media (max-width: 768px) {
        .tea-grid {
          grid-template-columns: 1fr;
        }
      }
    `;
    document.head.appendChild(style);
  }
}
