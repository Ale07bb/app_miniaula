import axios from 'axios';
import { getToken } from '../config/session';
import logger from '../utils/logger';

// RT-F08: la URL de la API sale solo de VITE_API_URL (Vite la fija al compilar); sin valor de respaldo.
const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error('Falta la variable VITE_API_URL. Defínela en .env (ver .env.example) y reinicia el servidor.');
}

let unauthorizedHandler = null;

/** AuthProvider registra aquí su logout para que un 401 limpie sesión (almacenamiento y estado). */
export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register'];

const isAuthEndpoint = (url = '') => AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));

const axiosClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// RT-F03: adjunta el JWT en cada petición y marca su inicio para medir la duración.
axiosClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.metadata = { start: performance.now() };
  return config;
});

/** Observabilidad (solo en desarrollo): método, ruta, estado, duración y el requestId que devolvió la API. */
const logRequest = (config = {}, response, error) => {
  const status = response?.status ?? 0;
  const label = `${(config.method ?? 'get').toUpperCase()} ${config.url} -> ${status || 'sin respuesta'}`;
  const level = !response || status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info';
  logger[level](label, {
    tipo: 'api',
    ms: config.metadata ? Math.round(performance.now() - config.metadata.start) : undefined,
    requestId: response?.headers?.['x-request-id'],
    ...(error && { codigo: response?.data?.error?.code ?? error.code }),
  });
};

/** Cierra la sesión si un 401 llega fuera del login/registro (token vencido o inválido). */
const handleUnauthorized = (error) => {
  const isUnauthorized = error.response?.status === 401 && !isAuthEndpoint(error.config?.url);
  if (!isUnauthorized || !unauthorizedHandler) return;
  try {
    unauthorizedHandler();
  } catch {
    // Un fallo al cerrar sesión no debe ocultar el error original de la petición.
  }
};

// RT-F03 / RT-F02: punto central de todos los errores HTTP. Un 401 cierra la sesión y redirige a /login;
// una API caída llega aquí sin `response` y `parseApiError` (utils/errorMapper) la traduce a un mensaje amigable.
axiosClient.interceptors.response.use(
  (response) => {
    logRequest(response.config, response);
    return response;
  },
  (error) => {
    logRequest(error.config, error.response, error);
    handleUnauthorized(error);
    return Promise.reject(error);
  },
);

export default axiosClient;
