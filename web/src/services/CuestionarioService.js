import axiosClient from '../api/axiosClient';

/**
 * Dominio de cuestionarios: intentos del estudiante y preguntas del instructor (RF-14, RF-15).
 * Convención de clase: cada función devuelve `new Promise` y resuelve `response.data`.
 * Los componentes la usan como `{Servicio}.funcion()` y no saben que existe Axios (RT-F03).
 */

/** POST /lecciones/:id/intentos → { nota, aprobado, intentosRestantes, mejorNota, ... }; 403 MAX_ATTEMPTS_REACHED. */
export const enviarIntentos = (id, respuestas) => {
  return new Promise((resolve, reject) => {
    axiosClient.post(`/lecciones/${id}/intentos`, { respuestas })
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** POST /lecciones/:id/preguntas: { enunciado, opciones, indiceCorrecto }. */
export const crearPregunta = (leccionId, data) => {
  return new Promise((resolve, reject) => {
    axiosClient.post(`/lecciones/${leccionId}/preguntas`, data)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** PUT /preguntas/:id. */
export const actualizarPregunta = (id, data) => {
  return new Promise((resolve, reject) => {
    axiosClient.put(`/preguntas/${id}`, data)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** DELETE /preguntas/:id → 204. */
export const eliminarPregunta = (id) => {
  return new Promise((resolve, reject) => {
    axiosClient.delete(`/preguntas/${id}`)
      .then(() => resolve())
      .catch((error) => reject(error));
  });
};

export default {
  enviarIntentos,
  crearPregunta,
  actualizarPregunta,
  eliminarPregunta,
};
