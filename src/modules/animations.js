/**
 * Animation Module - Smooth animations using requestAnimationFrame
 * @module modules/animations
 */

/**
 * Easing functions for animations
 */
const easings = {
  linear: t => t,
  easeInQuad: t => t * t,
  easeOutQuad: t => 1 - (1 - t) * (1 - t),
  easeInOutQuad: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  easeInCubic: t => t * t * t,
  easeOutCubic: t => 1 - Math.pow(1 - t, 3),
  easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
};

/**
 * Animate element properties using requestAnimationFrame
 * @param {HTMLElement} element - Target element
 * @param {Object} props - CSS properties to animate (e.g., {opacity: 1, transform: 'scale(1)'})
 * @param {number} durationMs - Animation duration in milliseconds
 * @param {string} easing - Easing function name
 * @returns {Promise<void>} - Resolves when animation completes
 */
export function animate(element, props, durationMs = 300, easing = 'easeOutQuad') {
  return new Promise(resolve => {
    const startTime = performance.now();
    const startValues = {};
    const easingFn = easings[easing] || easings.easeOutQuad;
    
    // Parse start values for numeric properties
    Object.keys(props).forEach(prop => {
      if (prop === 'opacity') {
        startValues[prop] = parseFloat(getComputedStyle(element).opacity);
      }
      // Add more property parsing as needed
    });
    
    const tick = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const easedProgress = easingFn(progress);
      
      // Apply animated values
      Object.entries(props).forEach(([prop, endValue]) => {
        if (prop === 'opacity') {
          const startValue = startValues[prop] || 0;
          element.style.opacity = startValue + (endValue - startValue) * easedProgress;
        } else if (prop === 'transform') {
          element.style.transform = endValue;
        } else {
          element.style[prop] = endValue;
        }
      });
      
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        resolve();
      }
    };
    
    requestAnimationFrame(tick);
  });
}

/**
 * Fade in element
 * @param {HTMLElement} element
 * @param {number} durationMs
 * @returns {Promise<void>}
 */
export function fadeIn(element, durationMs = 200) {
  element.style.opacity = '0';
  element.style.display = '';
  return animate(element, { opacity: 1 }, durationMs, 'easeOutQuad');
}

/**
 * Fade out element
 * @param {HTMLElement} element
 * @param {number} durationMs
 * @returns {Promise<void>}
 */
export async function fadeOut(element, durationMs = 200) {
  await animate(element, { opacity: 0 }, durationMs, 'easeOutQuad');
  element.style.display = 'none';
}

/**
 * Slide element in from direction
 * @param {HTMLElement} element
 * @param {'left'|'right'|'top'|'bottom'} direction
 * @param {number} durationMs
 * @returns {Promise<void>}
 */
export function slideIn(element, direction = 'left', durationMs = 300) {
  const transforms = {
    left: 'translateX(-100%)',
    right: 'translateX(100%)',
    top: 'translateY(-100%)',
    bottom: 'translateY(100%)'
  };
  
  element.style.transform = transforms[direction];
  element.style.opacity = '0';
  element.style.display = '';
  
  return new Promise(resolve => {
    requestAnimationFrame(() => {
      element.style.transition = `transform ${durationMs}ms cubic-bezier(0.25, 0.1, 0.25, 1), opacity ${durationMs}ms ease-out`;
      element.style.transform = 'translateX(0) translateY(0)';
      element.style.opacity = '1';
      
      setTimeout(() => {
        element.style.transition = '';
        resolve();
      }, durationMs);
    });
  });
}

/**
 * Counter animation (number counting up/down)
 * @param {HTMLElement} element - Element to update with text content
 * @param {number} from - Starting number
 * @param {number} to - Ending number
 * @param {number} durationMs
 * @returns {Promise<void>}
 */
export function animateCounter(element, from, to, durationMs = 500) {
  return new Promise(resolve => {
    const startTime = performance.now();
    const diff = to - from;
    
    const tick = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const easedProgress = easings.easeOutQuad(progress);
      
      const currentValue = from + (diff * easedProgress);
      element.textContent = Math.round(currentValue).toString();
      
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        element.textContent = to.toString();
        resolve();
      }
    };
    
    requestAnimationFrame(tick);
  });
}

/**
 * Pulse animation (scale up and down)
 * @param {HTMLElement} element
 * @param {number} scale - Maximum scale (e.g., 1.1)
 * @param {number} durationMs
 * @returns {Promise<void>}
 */
export function pulse(element, scale = 1.1, durationMs = 300) {
  return new Promise(resolve => {
    element.style.transition = `transform ${durationMs / 2}ms cubic-bezier(0.25, 0.1, 0.25, 1)`;
    element.style.transform = `scale(${scale})`;
    
    setTimeout(() => {
      element.style.transform = 'scale(1)';
      setTimeout(() => {
        element.style.transition = '';
        resolve();
      }, durationMs / 2);
    }, durationMs / 2);
  });
}
