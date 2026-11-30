import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import Button from '../../components/Button';
import { Trophy, Compass, ArrowRight } from 'lucide-react';

/**
 * Cierre del curso: aparece solo en el momento en que el estudiante completa la última lección (no al volver a un curso
 * ya terminado). Lleva a "Mis cursos" (su página principal) o al catálogo; "Quedarme aquí" deja repasar sin salir.
 */
export const CursoCompletado = ({ titulo, total, onClose }) => {
  const navigate = useNavigate();
  useEscapeKey(true, onClose);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="curso-completado-titulo" className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 border border-slate-200 shadow-xl text-center space-y-4">
        <div className="inline-flex p-4 rounded-full bg-emerald-50 text-emerald-600"><Trophy className="w-8 h-8" /></div>
        <h2 id="curso-completado-titulo" className="text-2xl font-extrabold text-slate-900">¡Curso completado!</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Terminaste las {total} lecciones de <strong className="text-slate-900">{titulo}</strong>. Tu avance queda guardado:
          puedes repasarlo cuando quieras desde Mis cursos.
        </p>
        {/* La acción principal ocupa todo el ancho; las secundarias van debajo, cada una en una sola línea. */}
        <div className="space-y-2 pt-2">
          <Button variant="primary" size="md" fullWidth onClick={() => navigate('/mis-cursos')}>
            Ir a Mis cursos<ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="md" icon={Compass} className="whitespace-nowrap" onClick={() => navigate('/catalogo')}>Explorar cursos</Button>
            <Button variant="ghost" size="md" className="whitespace-nowrap" onClick={onClose}>Quedarme aquí</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CursoCompletado;
