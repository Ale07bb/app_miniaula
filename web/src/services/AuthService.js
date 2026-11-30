import axiosClient from '../api/axiosClient';

/**
 * Dominio de autenticación y cuenta del usuario (RF-01 a RF-03).
 * Convención de clase: cada función devuelve `new Promise` y resuelve `response.data`.
 * Los componentes la usan como `{Servicio}.funcion()` y no saben que existe Axios (RT-F03).
 */

/** POST /auth/login → { token, user }. */
export const login = (credentials) => {
  return new Promise((resolve, reject) => {
    axiosClient.post('/auth/login', credentials)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** POST /auth/register → usuario creado (rol estudiante o instructor). */
export const register = (data) => {
  return new Promise((resolve, reject) => {
    axiosClient.post('/auth/register', data)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** GET /users/me → perfil del usuario con sesión. */
export const getMe = () => {
  return new Promise((resolve, reject) => {
    axiosClient.get('/users/me')
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

/** PUT /users/me: { nombre, email } y `password` solo si se escribió. */
export const actualizarPerfil = (data) => {
  return new Promise((resolve, reject) => {
    axiosClient.put('/users/me', data)
      .then((response) => resolve(response.data))
      .catch((error) => reject(error));
  });
};

export default {
  login,
  register,
  getMe,
  actualizarPerfil,
};
