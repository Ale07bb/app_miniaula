import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Terminal, X, Trash2 } from 'lucide-react';
import logger, { subscribeLogs, clearLogs } from '../utils/logger';

const LEVEL_STYLE = {
  debug: 'text-slate-400',
  info: 'text-sky-300',
  warn: 'text-amber-300',
  error: 'text-rose-400',
};

const FILTROS = { todos: () => true, errores: (e) => e.level === 'error' || e.level === 'warn', api: (e) => e.context?.tipo === 'api' };

const Entrada = ({ entry }) => {
  const { tipo, ...context } = entry.context ?? {};
  const detalle = Object.keys(context).length ? JSON.stringify(context) : '';
  return (
    <li className="px-3 py-1.5 border-b border-slate-800 font-mono text-[11px] leading-snug">
      <span className="text-slate-500">{entry.time.toLocaleTimeString()}</span>{' '}
      <span className={`font-bold uppercase ${LEVEL_STYLE[entry.level]}`}>{entry.level}</span>{' '}
      <span className="text-slate-100 break-words">{entry.message}</span>
      {detalle && <div className="text-slate-400 break-all">{detalle}</div>}
    </li>
  );
};

/** Registra cada cambio de ruta para seguir el recorrido del usuario. */
const useRouteLog = () => {
  const { pathname } = useLocation();
  useEffect(() => logger.debug(`Navegación a ${pathname}`), [pathname]);
};

/**
 * Panel de logs SOLO en desarrollo (App lo carga con import.meta.env.DEV, así no entra en el build de producción).
 * Muestra peticiones a la API (estado, duración, requestId del backend), errores de React y de script.
 */
export const DevLogPanel = () => {
  const [entries, setEntries] = useState([]);
  const [open, setOpen] = useState(false);
  const [filtro, setFiltro] = useState('todos');
  useRouteLog();
  useEffect(() => subscribeLogs(setEntries), []);

  const errores = entries.filter(FILTROS.errores).length;
  const visibles = entries.filter(FILTROS[filtro]);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 px-3 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-lg hover:bg-slate-800" aria-label="Abrir panel de logs">
        <Terminal className="w-4 h-4" />
        Logs
        {errores > 0 && <span className="px-1.5 rounded-full bg-rose-500 text-[10px]">{errores}</span>}
      </button>
    );
  }

  return (
    <section className="fixed bottom-4 left-4 z-50 w-[calc(100vw-2rem)] sm:w-[32rem] max-h-[60vh] flex flex-col rounded-xl bg-slate-900 text-white shadow-2xl border border-slate-700" aria-label="Panel de logs de desarrollo">
      <header className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-700">
        <span className="text-xs font-bold flex items-center gap-1.5"><Terminal className="w-4 h-4" />Logs de desarrollo ({entries.length})</span>
        <div className="flex items-center gap-1">
          {Object.keys(FILTROS).map((f) => (
            <button key={f} type="button" onClick={() => setFiltro(f)} className={`px-2 py-0.5 rounded text-[11px] capitalize ${filtro === f ? 'bg-indigo-600' : 'hover:bg-slate-800'}`}>{f}</button>
          ))}
          <button type="button" onClick={clearLogs} aria-label="Limpiar logs" className="p-1 rounded hover:bg-slate-800"><Trash2 className="w-4 h-4" /></button>
          <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar panel de logs" className="p-1 rounded hover:bg-slate-800"><X className="w-4 h-4" /></button>
        </div>
      </header>
      <ul className="overflow-y-auto flex-1">
        {visibles.length === 0 ? <li className="px-3 py-6 text-center text-xs text-slate-500">Sin eventos todavía.</li> : visibles.map((e) => <Entrada key={e.id} entry={e} />)}
      </ul>
    </section>
  );
};

export default DevLogPanel;
