import axiosClient from '../api/axiosClient';

/**
 * Dominio de cursos: catálogo, gestión del instructor y métricas (RF-04 a RF-07, RF-11, RF-16).
 * Convención de clase: cada función devuelve `new Promise` y resuelve `response.data`.
 * Los componentes la usan como `{Servicio}.funcion()` y no saben que existe Axios (RT-F03).
 */

/** Quita filtros vacíos para no enviar `?q=&categoria=`. */
const limpiarParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''));

/** GET /cursos?categoria=&nivel=&q=&page=&limit= → { cursos, total, page, totalPages }. */
export const obtenerTodos = (params = {}) => {
  return new Promise((resolve, reject) => {
    axiosClient.get('/cursos', { params: limpiarParams(params) })
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** GET /cursos/:id → curso con su temario (sin contenido de lecciones). */
export const obtenerPorId = (id) => {
  return new Promise((resolve, reject) => {
    axiosClient.get(`/cursos/${id}`)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** POST /cursos → curso nuevo en borrador. */
export const crear = (data) => {
  return new Promise((resolve, reject) => {
    axiosClient.post('/cursos', data)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** PUT /cursos/:id → curso actualizado. */
export const actualizar = (id, data) => {
  return new Promise((resolve, reject) => {
    axiosClient.put(`/cursos/${id}`, data)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** PATCH /cursos/:id/estado → 422 COURSE_EMPTY / QUIZ_WITHOUT_QUESTIONS si no se puede publicar. */
export const cambiarEstado = (id, estado) => {
  return new Promise((resolve, reject) => {
    axiosClient.patch(`/cursos/${id}/estado`, { estado })
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** DELETE /cursos/:id → 204; 409 COURSE_HAS_STUDENTS si tiene alumnos. */
export const eliminar = (id) => {
  return new Promise((resolve, reject) => {
    axiosClient.delete(`/cursos/${id}`)
      .then(() => resolve())
      .catch((error) => reject(error));
  });
};

/** GET /instructor/cursos/:id/resumen → métricas del panel (RF-16). */
export const obtenerResumen = (id) => {
  return new Promise((resolve, reject) => {
    axiosClient.get(`/instructor/cursos/${id}/resumen`)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** GET /instructor/cursos → cursos del instructor con totales. */
export const obtenerMisCursos = () => {
  return new Promise((resolve, reject) => {
    axiosClient.get('/instructor/cursos')
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** POST /cursos/:id/inscripcion → 409 ALREADY_ENROLLED si ya está inscrito. */
export const inscribirse = (id) => {
  return new Promise((resolve, reject) => {
    axiosClient.post(`/cursos/${id}/inscripcion`)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

export default {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  cambiarEstado,
  eliminar,
  obtenerResumen,
  obtenerMisCursos,
  inscribirse,
};
