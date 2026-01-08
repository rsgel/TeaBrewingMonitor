/**
 * Notification Module - Browser notifications and audio alerts
 * @module modules/notifications
 */

/**
 * Request notification permission
 * @returns {Promise<'granted'|'denied'|'default'>}
 */
export async function requestPermission() {
  if (!isSupported()) {
    console.warn('Notifications not supported in this browser');
    return 'denied';
  }
  
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (error) {
    console.error('Failed to request notification permission:', error);
    return 'denied';
  }
}

/**
 * Show notification for completed timer
 * @param {string} teaType - Tea type name
 * @returns {void}
 */
export function notifyTimerComplete(teaType) {
  if (!isSupported() || Notification.permission !== 'granted') {
    console.warn('Cannot show notification: permission not granted');
    return;
  }
  
  try {
    const notification = new Notification('Tea Ready! ☕', {
      body: `Your ${teaType} is perfectly brewed and ready to enjoy.`,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: 'tea-timer',
      requireInteraction: true,
      vibrate: [200, 100, 200]
    });
    
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    
    // Auto-close after 10 seconds if not interacted with
    setTimeout(() => notification.close(), 10000);
  } catch (error) {
    console.error('Failed to show notification:', error);
  }
}

/**
 * Play audio alert
 * @param {'bell'|'chime'|'silent'} soundType - Sound type
 * @returns {void}
 */
export function playAlert(soundType = 'bell') {
  if (soundType === 'silent') return;
  
  try {
    // Using Web Audio API for beep sound generation
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Configure sound based on type
    if (soundType === 'bell') {
      // Bell-like sound: two tones
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
      
      // Second tone
      setTimeout(() => {
        const osc2 = audioContext.createOscillator();
        const gain2 = audioContext.createGain();
        osc2.connect(gain2);
        gain2.connect(audioContext.destination);
        osc2.frequency.value = 1000;
        gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        osc2.start(audioContext.currentTime);
        osc2.stop(audioContext.currentTime + 0.5);
      }, 600);
    } else if (soundType === 'chime') {
      // Chime sound: ascending tones
      const frequencies = [523, 659, 784]; // C, E, G
      frequencies.forEach((freq, i) => {
        setTimeout(() => {
          const osc = audioContext.createOscillator();
          const gain = audioContext.createGain();
          osc.connect(gain);
          gain.connect(audioContext.destination);
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.2, audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
          osc.start(audioContext.currentTime);
          osc.stop(audioContext.currentTime + 0.3);
        }, i * 200);
      });
    }
  } catch (error) {
    console.error('Failed to play alert sound:', error);
  }
}

/**
 * Check if notifications are supported
 * @returns {boolean}
 */
export function isSupported() {
  return 'Notification' in window;
}

/**
 * Get current notification permission status
 * @returns {'granted'|'denied'|'default'}
 */
export function getPermissionStatus() {
  if (!isSupported()) return 'denied';
  return Notification.permission;
}
