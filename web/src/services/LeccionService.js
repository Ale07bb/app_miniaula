import axiosClient from '../api/axiosClient';

/**
 * Dominio de lecciones: edición del instructor y avance del estudiante (RF-08 a RF-10, RF-12).
 * Convención de clase: cada función devuelve `new Promise` y resuelve `response.data`.
 * Los componentes la usan como `{Servicio}.funcion()` y no saben que existe Axios (RT-F03).
 */

/** GET /lecciones/:id → 403 LESSON_LOCKED / NOT_ENROLLED al estudiante; el instructor recibe `indiceCorrecto`. */
export const obtenerPorId = (id) => {
  return new Promise((resolve, reject) => {
    axiosClient.get(`/lecciones/${id}`)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** POST /cursos/:id/lecciones → lección nueva al final del temario. */
export const crear = (cursoId, data) => {
  return new Promise((resolve, reject) => {
    axiosClient.post(`/cursos/${cursoId}/lecciones`, data)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** PUT /lecciones/:id: { titulo, contenido, videoUrl, notaMinima } (el tipo no cambia). */
export const actualizar = (id, data) => {
  return new Promise((resolve, reject) => {
    axiosClient.put(`/lecciones/${id}`, data)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** DELETE /lecciones/:id → 204; las demás se reordenan. */
export const eliminar = (id) => {
  return new Promise((resolve, reject) => {
    axiosClient.delete(`/lecciones/${id}`)
      .then(() => resolve())
      .catch((error) => reject(error));
  });
};

/** PATCH /cursos/:id/lecciones/orden con la lista completa de ids → lecciones ordenadas. */
export const reordenar = (cursoId, nuevoOrden) => {
  return new Promise((resolve, reject) => {
    axiosClient.patch(`/cursos/${cursoId}/lecciones/orden`, { orden: nuevoOrden })
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** POST /lecciones/:id/completar → progreso de la lección (desbloquea la siguiente). */
export const completar = (id) => {
  return new Promise((resolve, reject) => {
    axiosClient.post(`/lecciones/${id}/completar`)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

export default {
  obtenerPorId,
  crear,
  actualizar,
  eliminar,
  reordenar,
  completar,
};
