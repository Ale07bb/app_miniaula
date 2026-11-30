import { useEffect } from 'react';

/** Llama a `onEscape` al pulsar Escape mientras `active` sea verdadero (modales y menús). */
export const useEscapeKey = (active, onEscape) => {
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onEscape(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, onEscape]);
};

export default useEscapeKey;
