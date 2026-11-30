import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import NavigationHandler from './NavigationHandler';
import AuthenticatedRoute from './AuthenticatedRoute';
import RoleRoute from './RoleRoute';
import { ROLES } from '../constants';
import Spinner from '../components/Spinner';
import NotFound from '../pages/NotFound';

// Páginas de Autenticación y Perfil: se cargan de inmediato (ruta de entrada, cualquier rol las usa).
import FormLogin from '../pages/auth/FormLogin';
import FormRegistro from '../pages/auth/FormRegistro';
import PerfilPage from '../pages/auth/PerfilPage';

// Catálogo público: la ruta con más tráfico (también la visita quien no tiene sesión); se queda sin dividir.
import CatalogoList from '../pages/catalogo/CatalogoList';
import CursoDetalle from '../pages/catalogo/CursoDetalle';

// Páginas del Estudiante (carga perezosa con React.lazy)
const MisCursosList = lazy(() => import('../pages/estudiante/MisCursosList'));
const InscripcionDetalle = lazy(() => import('../pages/estudiante/InscripcionDetalle'));

const CargandoPagina = () => (
  <div className="flex items-center justify-center py-24">
    <Spinner label="Cargando página..." />
  </div>
);

export const RouterConfig = () => {
  return (
    <>
      <NavigationHandler />
      <Suspense fallback={<CargandoPagina />}>
        <Routes>
          {/* Redirección Inicial */}
          <Route path="/" element={<Navigate to="/catalogo" replace />} />

          {/* Rutas Públicas */}
          <Route path="/login" element={<FormLogin />} />
          <Route path="/registro" element={<FormRegistro />} />
          <Route path="/catalogo" element={<CatalogoList />} />
          <Route path="/cursos/:id" element={<CursoDetalle />} />

          {/* Rutas Autenticadas Comunes */}
          <Route element={<AuthenticatedRoute />}>
            <Route path="/perfil" element={<PerfilPage />} />
          </Route>

          {/* Rutas para Estudiantes */}
          <Route element={<RoleRoute allowedRoles={ROLES.ESTUDIANTE} />}>
            <Route path="/mis-cursos" element={<MisCursosList />} />
            <Route path="/mis-cursos/:cursoId" element={<InscripcionDetalle />} />
            <Route path="/mis-cursos/:cursoId/lecciones/:leccionId" element={<InscripcionDetalle />} />
          </Route>

          {/* Ruta Fallback: página propia en vez de un redirect silencioso al catálogo */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
};

export default RouterConfig;
