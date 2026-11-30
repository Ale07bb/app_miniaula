import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, GraduationCap, LayoutDashboard, SearchX } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../constants';
import Button from '../components/Button';

/**
 * Ruta comodín (RT-F01): antes redirigía al catálogo en silencio; un enlace roto o una URL mal escrita
 * no avisaban de nada. Ahora muestra una página propia, con el destino sugerido según la sesión.
 */
export const NotFound = () => {
  const { isLoggedIn, user } = useAuth();

  const destino = !isLoggedIn
    ? { to: '/catalogo', label: 'Ir al catálogo', icon: Compass }
    : user?.rol === ROLES.INSTRUCTOR
      ? { to: '/instructor/cursos', label: 'Ir a mis cursos', icon: LayoutDashboard }
      : { to: '/mis-cursos', label: 'Ir a mis cursos', icon: GraduationCap };

  return (
    <div className="min-h-app-content flex flex-col items-center justify-center text-center px-4 py-16">
      <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-5">
        <SearchX className="w-10 h-10" />
      </div>
      <h1 className="text-5xl font-extrabold text-slate-900">404</h1>
      <h2 className="mt-2 text-lg font-semibold text-slate-800">Esta página no existe</h2>
      <p className="mt-2 text-sm text-slate-500 max-w-sm">
        Revisa el enlace que seguiste o vuelve a un lugar conocido.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to={destino.to}>
          <Button variant="primary" icon={destino.icon}>{destino.label}</Button>
        </Link>
        {isLoggedIn && (
          <Link to="/catalogo">
            <Button variant="outline" icon={Compass}>Ver el catálogo</Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default NotFound;
