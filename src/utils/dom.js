/**
 * DOM Helper Utilities - Simplify DOM manipulation
 * @module utils/dom
 */

/**
 * Create an element with attributes and children
 * @param {string} tag - HTML tag name
 * @param {Object} attrs - Attributes object
 * @param {Array<HTMLElement|string>} children - Child elements or text
 * @returns {HTMLElement}
 */
export function createElement(tag, attrs = {}, children = []) {
  const element = document.createElement(tag);
  
  // Set attributes
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === 'className') {
      element.className = value;
    } else if (key === 'dataset') {
      Object.entries(value).forEach(([dataKey, dataValue]) => {
        element.dataset[dataKey] = dataValue;
      });
    } else if (key.startsWith('on') && typeof value === 'function') {
      const event = key.substring(2).toLowerCase();
      element.addEventListener(event, value);
    } else {
      element.setAttribute(key, value);
    }
  });
  
  // Append children
  children.forEach(child => {
    if (typeof child === 'string') {
      element.appendChild(document.createTextNode(child));
    } else if (child instanceof HTMLElement) {
      element.appendChild(child);
    }
  });
  
  return element;
}

/**
 * Select element(s) from the DOM
 * @param {string} selector - CSS selector
 * @param {HTMLElement} parent - Parent element (default: document)
 * @returns {HTMLElement|null}
 */
export function select(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * Select all elements matching selector
 * @param {string} selector - CSS selector
 * @param {HTMLElement} parent - Parent element (default: document)
 * @returns {NodeList}
 */
export function selectAll(selector, parent = document) {
  return parent.querySelectorAll(selector);
}

/**
 * Add class to element
 * @param {HTMLElement} element
 * @param {string} className
 */
export function addClass(element, className) {
  element.classList.add(className);
}

/**
 * Remove class from element
 * @param {HTMLElement} element
 * @param {string} className
 */
export function removeClass(element, className) {
  element.classList.remove(className);
}

/**
 * Toggle class on element
 * @param {HTMLElement} element
 * @param {string} className
 */
export function toggleClass(element, className) {
  element.classList.toggle(className);
}

/**
 * Set element content (HTML or text)
 * @param {HTMLElement} element
 * @param {string} content
 * @param {boolean} asHTML - If true, set as innerHTML; otherwise textContent
 */
export function setContent(element, content, asHTML = false) {
  if (asHTML) {
    element.innerHTML = content;
  } else {
    element.textContent = content;
  }
}

/**
 * Clear all children from element
 * @param {HTMLElement} element
 */
export function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

/**
 * Show element (remove 'hidden' class)
 * @param {HTMLElement} element
 */
export function show(element) {
  element.classList.remove('hidden');
}

/**
 * Hide element (add 'hidden' class)
 * @param {HTMLElement} element
 */
export function hide(element) {
  element.classList.add('hidden');
}
