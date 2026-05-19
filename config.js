window.APP_CONFIG = window.APP_CONFIG || {};

window.APP_CONFIG.API_BASE_URL =
  window.APP_CONFIG.API_BASE_URL ||
  window.API_BASE_URL ||
  window.BASE_URL ||
  (window.location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:8080'
    : window.location.origin);

window.BASE_URL = String(window.APP_CONFIG.API_BASE_URL).replace(/\/$/, '');
