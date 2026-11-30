import { useEffect, useState } from 'react';
import { obtenerDuracionVideo, VIDEO_MAX_SEGUNDOS } from '../utils/videoDuracion';
import { isVideoUrlValida } from '../utils/video';

const ESPERA_MS = 600; // espera a que el instructor termine de pegar o escribir

/**
 * Mide la duración del video de una URL y dice si cumple el máximo de 5 minutos.
 * estado: 'vacio' | 'midiendo' | 'ok' | 'largo' | 'desconocido'
 * Cada medición queda asociada a la URL medida: si la URL cambió, el estado es 'midiendo' desde el mismo
 * render (nunca se reutiliza el resultado del enlace anterior para permitir guardar).
 */
export const useVideoDuracion = (url) => {
  const limpia = url?.trim() ?? '';
  const valida = limpia !== '' && isVideoUrlValida(limpia);
  const [medicion, setMedicion] = useState({ url: null, segundos: null });

  useEffect(() => {
    if (!valida) return undefined;
    let vigente = true;
    const timer = setTimeout(async () => {
      const segundos = await obtenerDuracionVideo(limpia);
      if (vigente) setMedicion({ url: limpia, segundos });
    }, ESPERA_MS);
    return () => {
      vigente = false;
      clearTimeout(timer);
    };
  }, [limpia, valida]);

  if (!valida) return { estado: 'vacio', segundos: null };
  if (medicion.url !== limpia) return { estado: 'midiendo', segundos: null };
  if (medicion.segundos === null) return { estado: 'desconocido', segundos: null };
  return { estado: medicion.segundos > VIDEO_MAX_SEGUNDOS ? 'largo' : 'ok', segundos: medicion.segundos };
};

export default useVideoDuracion;
