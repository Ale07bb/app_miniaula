import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import NavigationHandler from './NavigationHandler';
import AuthenticatedRoute from './AuthenticatedRoute';
import NotFound from '../pages/NotFound';

// Páginas de Autenticación y Perfil: se cargan de inmediato (ruta de entrada, cualquier rol las usa).
import FormLogin from '../pages/auth/FormLogin';
import FormRegistro from '../pages/auth/FormRegistro';
import PerfilPage from '../pages/auth/PerfilPage';

// Catálogo público: la ruta con más tráfico (también la visita quien no tiene sesión); se queda sin dividir.
import CatalogoList from '../pages/catalogo/CatalogoList';

// VERSIÓN PROVISIONAL (lote F4): solo declara las rutas de las pantallas que ya compilan.
// Faltan el detalle del curso (necesita InscripcionService) y las rutas por rol de estudiante e
// instructor, con su carga perezosa. Antes de la entrega hay que reemplazarlo por la versión completa.
export const RouterConfig = () => {
  return (
    <>
      <NavigationHandler />
      <Routes>
        {/* Redirección Inicial */}
        <Route path="/" element={<Navigate to="/catalogo" replace />} />

        {/* Rutas Públicas */}
        <Route path="/login" element={<FormLogin />} />
        <Route path="/registro" element={<FormRegistro />} />
        <Route path="/catalogo" element={<CatalogoList />} />

        {/* Rutas Autenticadas Comunes */}
        <Route element={<AuthenticatedRoute />}>
          <Route path="/perfil" element={<PerfilPage />} />
        </Route>

        {/* Ruta Fallback: página propia en vez de un redirect silencioso al catálogo */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default RouterConfig;
