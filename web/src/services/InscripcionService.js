import axiosClient from '../api/axiosClient';

/**
 * Dominio de inscripciones del estudiante (RF-11, RF-13).
 * Convención de clase: cada función devuelve `new Promise` y resuelve `response.data`.
 * Los componentes la usan como `{Servicio}.funcion()` y no saben que existe Axios (RT-F03).
 */

/** GET /inscripciones/mias → inscripciones con su curso y progreso. */
export const obtenerMias = () => {
  return new Promise((resolve, reject) => {
    axiosClient.get('/inscripciones/mias')
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** GET /cursos/:id/progreso → estado de cada lección (desbloqueada, completada, intentos). */
export const obtenerProgreso = (cursoId) => {
  return new Promise((resolve, reject) => {
    axiosClient.get(`/cursos/${cursoId}/progreso`)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** DELETE /cursos/:id/inscripcion → abandona el curso (la API borra la inscripción y su progreso; responde 204). */
export const abandonar = (cursoId) => {
  return new Promise((resolve, reject) => {
    axiosClient.delete(`/cursos/${cursoId}/inscripcion`)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

export default {
  obtenerMias,
  obtenerProgreso,
  abandonar,
};
