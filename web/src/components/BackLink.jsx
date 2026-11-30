import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/**
 * Enlace "Volver a..." de la cabecera de una pantalla. Se repetía igual en 4 páginas (catálogo, editor de
 * curso, editor de lección, panel); se extrae aquí (regla de UI/UX: no duplicar una combinación de clases).
 * Lleva padding vertical propio para que el área de toque supere el alto de la sola línea de texto.
 */
export const BackLink = ({ to, children }) => (
  <Link to={to} className="inline-flex items-center py-2 -my-2 touch:min-h-[44px] text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors">
    <ArrowLeft className="w-4 h-4 mr-1.5" />
    {children}
  </Link>
);

export default BackLink;
