// Interpreta el enlace de video que escribe el instructor (RF-08: "texto y enlace a video").
// El video nunca se sube al proyecto: se proyecta desde YouTube, Vimeo o un archivo público por URL.

const YOUTUBE = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/;
const VIMEO = /vimeo\.com\/(?:video\/)?(\d+)/;
const ARCHIVO = /\.(mp4|webm|ogg)$/i;

export const FORMATOS_VIDEO = 'YouTube, Vimeo o un archivo .mp4, .webm u .ogg';

const toUrl = (value) => {
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
};

/**
 * Convierte un enlace en lo que el reproductor necesita:
 * { tipo: 'iframe', src } para YouTube/Vimeo, { tipo: 'archivo', src } para un archivo de video, o null si no se reconoce.
 */
export const parseVideoUrl = (value) => {
  if (!value) return null;
  const url = toUrl(value);
  if (!url) return null;

  const youtube = url.href.match(YOUTUBE);
  if (youtube) return { tipo: 'iframe', proveedor: 'YouTube', id: youtube[1], src: `https://www.youtube-nocookie.com/embed/${youtube[1]}` };

  const vimeo = url.href.match(VIMEO);
  if (vimeo) return { tipo: 'iframe', proveedor: 'Vimeo', id: vimeo[1], src: `https://player.vimeo.com/video/${vimeo[1]}` };

  if (ARCHIVO.test(url.pathname)) return { tipo: 'archivo', proveedor: 'Archivo de video', src: url.href };
  return null;
};

/** true si el enlace se puede reproducir dentro de la lección. */
export const isVideoUrlValida = (value) => parseVideoUrl(value) !== null;
