const LOG_KEY  = 'galeia_error_log';
const MAX_ENTRIES = 100;

export function logError({ module = 'Desconocido', message, error }) {
  try {
    const existing = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
    const entry = {
      id:        Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      module,
      message,
      stack:     error?.stack ? error.stack.substring(0, 600) : null,
    };
    const updated = [entry, ...existing].slice(0, MAX_ENTRIES);
    localStorage.setItem(LOG_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('galeia:error-log-updated'));
  } catch (_) {}
}

export function getErrorLog() {
  try {
    return JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
  } catch {
    return [];
  }
}

export function clearErrorLog() {
  localStorage.removeItem(LOG_KEY);
  window.dispatchEvent(new CustomEvent('galeia:error-log-updated'));
}
