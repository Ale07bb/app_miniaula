import React, { useState } from 'react';
import InscripcionService from '../../services/InscripcionService';
import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { parseApiError, getGeneralMessage } from '../../utils/errorMapper';
import StatusFeedback from '../../components/StatusFeedback';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import { ESTADOS_CURSO } from '../../constants';
import { ArrowRight, CheckCircle2, Compass, Archive, LogOut } from 'lucide-react';

const accionDe = (porcentaje) => {
  if (porcentaje >= 100) return { label: 'Repasar', variant: 'outline' };
  if (porcentaje === 0) return { label: 'Empezar', variant: 'primary' };
  return { label: 'Continuar', variant: 'primary' };
};

const InscripcionCard = ({ inscripcion, onAbandonar }) => {
  const { curso, progresoPorcentaje: porcentaje, completadas, totalLecciones, cursoId } = inscripcion;
  const completado = porcentaje >= 100;
  const archivado = curso.estado === ESTADOS_CURSO.ARCHIVADO;
  const accion = accionDe(porcentaje);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
      {/* flex-1 + mt-auto: la barra de progreso queda a la misma altura en toda la fila, sin importar el largo de la descripción */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="primary">{curso.categoria}</Badge>
            <Badge variant={curso.nivel}>{curso.nivel}</Badge>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {archivado && <Badge variant="neutral" icon={Archive}>Archivado</Badge>}
            {completado && <Badge variant="success" icon={CheckCircle2}>Completado</Badge>}
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-900 line-clamp-2" title={curso.titulo}>{curso.titulo}</h3>
        <p className="mt-1 text-xs text-slate-500">Por {curso.instructor?.nombre}</p>
        <p className="mt-2 text-xs text-slate-500 line-clamp-2">{curso.descripcion}</p>

        <div className="mt-auto pt-5 space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-600">
            <span>Progreso del curso</span>
            <span className="font-bold text-slate-900">{porcentaje}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={porcentaje} aria-valuemin={0} aria-valuemax={100} aria-label={`Progreso de ${curso.titulo}`}>
            <div
              className={`h-full transition-all duration-500 rounded-full ${completado ? 'bg-emerald-500' : 'bg-indigo-600'}`}
              style={{ width: `${porcentaje}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">{completadas} de {totalLecciones} lecciones</p>
        </div>
      </div>

      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" icon={LogOut} onClick={() => onAbandonar(inscripcion)} aria-label={`Abandonar ${curso.titulo}`} className="text-slate-500 hover:text-rose-700 hover:bg-rose-50">
          Abandonar
        </Button>
        <Link to={`/mis-cursos/${cursoId}`}>
          <Button variant={accion.variant} size="sm">
            {accion.label}
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
};

/** Texto de la confirmación: dice qué se pierde y si podrá volver (un curso archivado ya no admite inscripciones). */
const mensajeAbandono = ({ curso, completadas, totalLecciones }) => {
  const perdida = completadas > 0
    ? `Se borrará tu avance (${completadas} de ${totalLecciones} lecciones) y tus intentos de cuestionario.`
    : 'Aún no tienes avance en este curso.';
  const regreso = curso.estado === ESTADOS_CURSO.ARCHIVADO
    ? 'El curso está archivado: no podrás volver a inscribirte.'
    : 'Podrás volver a inscribirte desde el catálogo, empezando de cero.';
  return `¿Abandonar "${curso.titulo}"? ${perdida} ${regreso}`;
};

export const MisCursosList = () => {
  const { data, loading, error, refetch, setData } = useFetch(InscripcionService.obtenerMias);
  const inscripciones = Array.isArray(data) ? data : [];

  const [aAbandonar, setAAbandonar] = useState(null);
  const [abandonando, setAbandonando] = useState(false);
  const [aviso, setAviso] = useState(null);

  const confirmarAbandono = async () => {
    setAbandonando(true);
    setAviso(null);
    try {
      await InscripcionService.abandonar(aAbandonar.cursoId);
      setData((prev) => prev.filter((i) => i.id !== aAbandonar.id));
      setAviso({ type: 'success', message: `Abandonaste "${aAbandonar.curso.titulo}".` });
    } catch (err) {
      setAviso({ type: 'error', message: getGeneralMessage(parseApiError(err)) });
    } finally {
      setAbandonando(false);
      setAAbandonar(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Mis cursos</h1>
          <p className="text-sm text-slate-500 mt-1">Continúa tus lecciones y sigue tu avance.</p>
        </div>
        <Link to="/catalogo">
          <Button variant="outline" size="sm" icon={Compass}>Explorar más cursos</Button>
        </Link>
      </div>

      {aviso && (
        <div className="mb-6">
          <Alert type={aviso.type} onClose={() => setAviso(null)}>{aviso.message}</Alert>
        </div>
      )}

      <StatusFeedback
        loading={loading && !data}
        error={error}
        isEmpty={!loading && inscripciones.length === 0}
        emptyTitle="Aún no estás inscrito en ningún curso"
        emptyMessage="Empieza a aprender hoy inscribiéndote en uno de los cursos del catálogo."
        emptyAction={
          <Link to="/catalogo">
            <Button variant="primary" size="md" icon={Compass}>Ver catálogo de cursos</Button>
          </Link>
        }
        onRetry={refetch}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {inscripciones.map((inscripcion) => (
            <InscripcionCard key={inscripcion.id} inscripcion={inscripcion} onAbandonar={setAAbandonar} />
          ))}
        </div>
      </StatusFeedback>

      <ConfirmDialog
        open={Boolean(aAbandonar)}
        title="Abandonar curso"
        message={aAbandonar ? mensajeAbandono(aAbandonar) : ''}
        confirmLabel="Abandonar curso"
        loading={abandonando}
        onConfirm={confirmarAbandono}
        onCancel={() => setAAbandonar(null)}
      />
    </div>
  );
};

export default MisCursosList;
