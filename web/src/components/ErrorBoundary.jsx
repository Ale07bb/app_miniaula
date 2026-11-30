import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import logger from '../utils/logger';
import Button from './Button';

/**
 * Atrapa errores de renderizado de React (los que no pasan por axios) para que la app no quede en blanco.
 * React solo ofrece esta capacidad con un componente de clase (getDerivedStateFromError / componentDidCatch).
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    logger.error(`Error de renderizado: ${error.message}`, { componentes: info.componentStack?.trim().split('\n').slice(0, 4).join(' ← ') });
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="max-w-lg mx-auto my-16 p-8 bg-white border border-slate-200 rounded-2xl text-center shadow-sm">
        <div className="inline-flex p-3 rounded-full bg-amber-100 text-amber-700 mb-3"><AlertTriangle className="w-6 h-6" /></div>
        <h2 className="text-lg font-bold text-slate-900">Algo salió mal en esta pantalla</h2>
        <p className="text-sm text-slate-600 mt-1 mb-5">Recarga la página para continuar. Si vuelve a pasar, avisa al equipo.</p>
        <Button variant="primary" icon={RotateCcw} onClick={() => window.location.reload()}>Recargar</Button>
      </div>
    );
  }
}

export default ErrorBoundary;
