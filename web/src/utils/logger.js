// Logger del frontend (observabilidad en desarrollo). Guarda los últimos eventos en memoria para el panel
// DevLogPanel y para inspeccionarlos desde el navegador con `window.__MINIAULA_LOGS__()`.
// En producción no hace nada: la entrega no imprime en consola ni guarda datos (regla "cero console.log").

const ENABLED = import.meta.env.DEV;
const MAX_ENTRIES = 200;

let entries = [];
let nextId = 1;
const listeners = new Set();

const notify = () => listeners.forEach((listener) => listener(entries));

const add = (level, message, context = {}) => {
  if (!ENABLED) return;
  entries = [{ id: nextId++, time: new Date(), level, message, context }, ...entries].slice(0, MAX_ENTRIES);
  notify();
};

export const logger = {
  debug: (message, context) => add('debug', message, context),
  info: (message, context) => add('info', message, context),
  warn: (message, context) => add('warn', message, context),
  error: (message, context) => add('error', message, context),
};

/** Suscribe al panel a los cambios; devuelve la función para cancelar la suscripción. */
export const subscribeLogs = (listener) => {
  listeners.add(listener);
  listener(entries);
  return () => listeners.delete(listener);
};

export const clearLogs = () => {
  entries = [];
  notify();
};

// Errores fuera de React (promesas sin catch, errores de script) y acceso para inspección.
if (ENABLED && typeof window !== 'undefined') {
  window.addEventListener('error', (e) => add('error', `Error de script: ${e.message}`, { fuente: e.filename, linea: e.lineno }));
  window.addEventListener('unhandledrejection', (e) => add('error', 'Promesa rechazada sin manejar', { motivo: String(e.reason?.message ?? e.reason) }));
  window.__MINIAULA_LOGS__ = () => entries.map(({ time, level, message, context }) => ({ time: time.toISOString(), level, message, ...context }));
}

export default logger;
