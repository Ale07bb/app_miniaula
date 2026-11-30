import React, { useState } from 'react';
import CursoService from '../../services/CursoService';
import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { parseApiError, getGeneralMessage } from '../../utils/errorMapper';
import { ERROR_CODES, ESTADOS_CURSO } from '../../constants';
import StatusFeedback from '../../components/StatusFeedback';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import { Plus, BookOpen, Users, Edit, BarChart2, Trash2, Archive, FileCheck, ChevronDown } from 'lucide-react';

export const BadgeEstado = ({ estado }) => {
  if (estado === ESTADOS_CURSO.PUBLICADO) return <Badge variant="success" icon={FileCheck}>Publicado</Badge>;
  if (estado === ESTADOS_CURSO.ARCHIVADO) return <Badge variant="neutral" icon={Archive}>Archivado</Badge>;
  return <Badge variant="warning">Borrador</Badge>;
};

const TONO_ESTADO = {
  [ESTADOS_CURSO.PUBLICADO]: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  [ESTADOS_CURSO.ARCHIVADO]: 'border-slate-200 bg-slate-100 text-slate-700',
  [ESTADOS_CURSO.BORRADOR]: 'border-amber-200 bg-amber-50 text-amber-800',
};

/** Un solo control: muestra el estado con su color y permite cambiarlo (antes había insignia + selector repetidos). */
const EstadoSelect = ({ curso, onChange }) => (
  <span className="relative inline-flex">
    <select
      value={curso.estado}
      onChange={(e) => onChange(curso, e.target.value)}
      aria-label={`Estado de ${curso.titulo}`}
      className={`appearance-none text-xs font-semibold touch:text-base touch:min-h-[44px] border rounded-full pl-3 pr-7 py-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 ${TONO_ESTADO[curso.estado] ?? TONO_ESTADO[ESTADOS_CURSO.BORRADOR]}`}
    >
      <option value={ESTADOS_CURSO.BORRADOR}>Borrador</option>
      <option value={ESTADOS_CURSO.PUBLICADO}>Publicado</option>
      <option value={ESTADOS_CURSO.ARCHIVADO}>Archivado</option>
    </select>
    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-70" aria-hidden="true" />
  </span>
);

const Acciones = ({ curso, onDelete }) => (
  <div className="inline-flex items-center space-x-1">
    <Link to={`/instructor/cursos/${curso.id}/resumen`}>
      <Button variant="ghost" size="sm" title="Panel de métricas" icon={BarChart2}>Métricas</Button>
    </Link>
    <Link to={`/instructor/cursos/${curso.id}/editar`}>
      <Button variant="outline" size="sm" title="Editar curso y temario" icon={Edit}>Editar</Button>
    </Link>
    <Button variant="ghost" size="sm" onClick={() => onDelete(curso)} title="Eliminar curso" aria-label={`Eliminar ${curso.titulo}`} className="text-rose-600 hover:text-rose-700 hover:bg-rose-50">
      <Trash2 className="w-4 h-4" />
    </Button>
  </div>
);

const plural = (n, uno, varios) => (n === 1 ? uno : varios);

const Totales = ({ curso }) => {
  const lecciones = Number(curso.totalLecciones ?? 0);
  const alumnos = Number(curso.totalInscripciones ?? 0);
  return (
    <div className="flex items-center gap-4 text-slate-700 text-sm">
      <span className="flex items-center"><BookOpen className="w-4 h-4 mr-1.5 text-slate-400" /><strong>{lecciones}</strong>&nbsp;{plural(lecciones, 'lección', 'lecciones')}</span>
      <span className="flex items-center"><Users className="w-4 h-4 mr-1.5 text-slate-400" /><strong>{alumnos}</strong>&nbsp;{plural(alumnos, 'alumno', 'alumnos')}</span>
    </div>
  );
};

export const InstructorCursosList = () => {
  const { data, loading, error, refetch, setData } = useFetch(CursoService.obtenerMisCursos);
  const cursos = Array.isArray(data) ? data : [];

  const [aviso, setAviso] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [conAlumnos, setConAlumnos] = useState(null); // curso que no se puede eliminar (409 COURSE_HAS_STUDENTS)
  const [archivando, setArchivando] = useState(false);

  const handleCambiarEstado = async (curso, estado) => {
    setAviso(null);
    try {
      const actualizado = await CursoService.cambiarEstado(curso.id, estado);
      setData((prev) => prev.map((c) => (c.id === curso.id ? { ...c, estado: actualizado.estado } : c)));
      setAviso({ type: 'success', message: `"${curso.titulo}" ahora está ${estado}.` });
    } catch (err) {
      setAviso({ type: 'error', message: getGeneralMessage(parseApiError(err)) });
    }
  };

  const confirmarEliminar = async () => {
    setEliminando(true);
    try {
      await CursoService.eliminar(aEliminar.id);
      setData((prev) => prev.filter((c) => c.id !== aEliminar.id));
      setAviso({ type: 'success', message: 'Curso eliminado.' });
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.code === ERROR_CODES.COURSE_HAS_STUDENTS) setConAlumnos(aEliminar);
      else setAviso({ type: 'error', message: parsed.message });
    } finally {
      setEliminando(false);
      setAEliminar(null);
    }
  };

  // RN-06: con alumnos inscritos se ofrece archivar directamente; la API sigue siendo la autoridad (409 si cambió entre tanto).
  const pedirEliminar = (curso) => (Number(curso.totalInscripciones) > 0 ? setConAlumnos(curso) : setAEliminar(curso));

  const archivarEnLugarDeEliminar = async () => {
    setArchivando(true);
    await handleCambiarEstado(conAlumnos, ESTADOS_CURSO.ARCHIVADO);
    setArchivando(false);
    setConAlumnos(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Mis cursos</h1>
          <p className="text-sm text-slate-500 mt-1">Gestiona tus cursos, lecciones y cuestionarios, y revisa el avance de tus alumnos.</p>
        </div>
        <Link to="/instructor/cursos/nuevo">
          <Button variant="primary" size="md" icon={Plus}>Crear curso</Button>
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
        isEmpty={!loading && cursos.length === 0}
        emptyTitle="Aún no has creado ningún curso"
        emptyMessage="Comienza creando tu primer curso con lecciones y cuestionarios."
        emptyAction={<Link to="/instructor/cursos/nuevo"><Button variant="primary" size="md" icon={Plus}>Crear mi primer curso</Button></Link>}
        onRetry={refetch}
      >
        {/* Escritorio (≥ 1024 px): tabla. Por debajo no cabe sin recortar títulos y acciones. */}
        <div className="hidden lg:block bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-6">Curso</th>
                <th className="py-3.5 px-4">Estado</th>
                <th className="py-3.5 px-4">Totales</th>
                <th className="py-3.5 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {cursos.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="py-4 px-6">
                    <div className="font-bold text-slate-900 line-clamp-1" title={c.titulo}>{c.titulo}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{c.categoria} · Nivel {c.nivel}</div>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap"><EstadoSelect curso={c} onChange={handleCambiarEstado} /></td>
                  <td className="py-4 px-4 whitespace-nowrap"><Totales curso={c} /></td>
                  <td className="py-4 px-6 text-right whitespace-nowrap"><Acciones curso={c} onDelete={pedirEliminar} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Móvil y tableta: tarjetas (2 columnas en tableta) */}
        <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
          {cursos.map((c) => (
            <div key={c.id} className="bg-white border border-slate-200 rounded-2xl shadow-xs p-4 flex flex-col gap-3">
              <div>
                <h3 className="font-bold text-slate-900 break-words">{c.titulo}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{c.categoria} · Nivel {c.nivel}</p>
              </div>
              <div className="flex items-center justify-between gap-2"><span className="text-xs font-medium text-slate-500">Estado</span><EstadoSelect curso={c} onChange={handleCambiarEstado} /></div>
              <Totales curso={c} />
              <div className="mt-auto pt-2 border-t border-slate-100 flex justify-end"><Acciones curso={c} onDelete={pedirEliminar} /></div>
            </div>
          ))}
        </div>
      </StatusFeedback>

      <ConfirmDialog
        open={Boolean(aEliminar)}
        title="Eliminar curso"
        message={aEliminar ? `¿Eliminar permanentemente "${aEliminar.titulo}"? Se borrarán también sus lecciones y preguntas. Esta acción no se puede deshacer.` : ''}
        confirmLabel="Eliminar"
        loading={eliminando}
        onConfirm={confirmarEliminar}
        onCancel={() => setAEliminar(null)}
      />

      <ConfirmDialog
        open={Boolean(conAlumnos)}
        title="Este curso tiene alumnos inscritos"
        message={conAlumnos ? `"${conAlumnos.titulo}" no puede eliminarse mientras tenga estudiantes inscritos. Puedes archivarlo: deja de aparecer en el catálogo y sus alumnos conservan su progreso.` : ''}
        confirmLabel="Archivar curso"
        loading={archivando}
        onConfirm={archivarEnLugarDeEliminar}
        onCancel={() => setConAlumnos(null)}
      />
    </div>
  );
};

export default InstructorCursosList;
