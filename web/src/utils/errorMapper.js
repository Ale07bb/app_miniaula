// Único traductor de errores de la API a mensajes para el usuario (RT-F05, RT-B05).
// Formato de la API: { error: { code, message, details } } con details = ["campo: mensaje", ...] | null.
import { ERROR_CODES } from '../constants';

const FIELD_DETAIL = /^([\w.]+): (.+)$/;

const DEFAULT_MESSAGE = 'Ha ocurrido un error inesperado al procesar la solicitud.';

/** Mensajes propios para los códigos que el usuario ve con más frecuencia; el resto usa el mensaje de la API. */
const FRIENDLY_MESSAGES = {
  [ERROR_CODES.LESSON_LOCKED]: 'Lección bloqueada. Completa la anterior.',
  [ERROR_CODES.DUPLICATE_EMAIL]: 'Este correo ya está registrado.',
  [ERROR_CODES.COURSE_HAS_STUDENTS]: 'El curso tiene alumnos, solo puedes archivarlo.',
  [ERROR_CODES.INVALID_CREDENTIALS]: 'Credenciales incorrectas.',
  [ERROR_CODES.NETWORK_ERROR]: 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
  TIMEOUT: 'El servidor tardó demasiado en responder. Inténtalo de nuevo.',
};

/** Mensajes por estado HTTP cuando la API no envía un mensaje propio (por ejemplo, un proxy caído). */
const STATUS_MESSAGES = {
  500: 'Error interno del servidor. Inténtalo más tarde.',
  502: 'El servidor no está disponible. Inténtalo más tarde.',
  503: 'El servidor no está disponible. Inténtalo más tarde.',
};

/** Códigos cuyo error pertenece a un campo concreto del formulario. */
const CODE_FIELD = {
  [ERROR_CODES.DUPLICATE_EMAIL]: 'email',
};

const isText = (value) => typeof value === 'string' && value.trim() !== '';

/** Convierte un detalle a texto legible; nunca devuelve "[object Object]". */
const detailToText = (detail) => {
  if (isText(detail)) return detail;
  if (isText(detail?.message)) return detail.message;
  return null;
};

const splitDetails = (details) => {
  const fieldErrors = {};
  const general = [];
  if (!Array.isArray(details)) return { fieldErrors, general };

  details.map(detailToText).filter(Boolean).forEach((detail) => {
    const match = detail.match(FIELD_DETAIL);
    if (match) fieldErrors[match[1]] = fieldErrors[match[1]] ?? match[2];
    else general.push(detail);
  });
  return { fieldErrors, general };
};

/**
 * Convierte cualquier error de axios en { status, code, message, details, fieldErrors, generalDetails }.
 * Las decisiones de interfaz se toman por `code`, nunca por el texto del mensaje.
 */
export const parseApiError = (err) => {
  if (!err?.response) return parseClientError(err);

  const apiError = err.response.data?.error;
  const code = isText(apiError?.code) ? apiError.code : 'UNKNOWN_ERROR';
  const details = Array.isArray(apiError?.details) ? apiError.details : [];
  const { fieldErrors, general } = splitDetails(details);
  const field = CODE_FIELD[code];
  const message = FRIENDLY_MESSAGES[code]
    ?? (isText(apiError?.message) ? apiError.message : STATUS_MESSAGES[err.response.status] ?? DEFAULT_MESSAGE);

  return {
    status: err.response.status,
    code,
    message,
    details,
    fieldErrors: field ? { [field]: message, ...fieldErrors } : fieldErrors,
    generalDetails: general,
  };
};

/** Error sin respuesta HTTP: API caída, sin red o tiempo agotado. Nunca expone el texto técnico de Axios. */
const parseClientError = (err) => {
  const isTimeout = err?.code === 'ECONNABORTED' || err?.code === 'ETIMEDOUT';
  const code = isTimeout ? 'TIMEOUT' : err?.request ? ERROR_CODES.NETWORK_ERROR : 'UNKNOWN_ERROR';
  return {
    status: 0,
    code,
    message: FRIENDLY_MESSAGES[code] ?? DEFAULT_MESSAGE,
    details: [],
    fieldErrors: {},
    generalDetails: [],
  };
};

/** Mensaje general para el aviso de la pantalla: el mensaje de la API más los detalles que no apuntan a un campo. */
export const getGeneralMessage = (parsed) => [parsed.message, ...parsed.generalDetails].join(' · ');

/**
 * Marca cada error de campo en React Hook Form. Los campos que el formulario no tiene
 * se suman al aviso general. Devuelve el texto del aviso general.
 */
export const applyFieldErrors = (setError, parsed, knownFields = []) => {
  const orphans = [];
  Object.entries(parsed.fieldErrors).forEach(([field, message]) => {
    if (knownFields.includes(field)) setError(field, { type: 'server', message });
    else orphans.push(`${field}: ${message}`);
  });
  const fieldOfCode = CODE_FIELD[parsed.code];
  const general = fieldOfCode && knownFields.includes(fieldOfCode) ? parsed.generalDetails : [getGeneralMessage(parsed)];
  return [...general, ...orphans].filter(Boolean).join(' · ');
};
