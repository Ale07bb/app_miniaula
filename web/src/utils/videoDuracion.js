// Duración de un video a partir de su URL, para aplicar la regla "videos cortos: máximo 5 minutos".
// Se mide en el navegador del instructor con las APIs públicas de cada proveedor (sin claves):
// YouTube → IFrame Player API · Vimeo → oEmbed (incluye `duration`) · archivo → metadatos del <video>.
import { parseVideoUrl } from './video';

export const VIDEO_MAX_SEGUNDOS = 5 * 60;
const TIMEOUT_MS = 10000;

const dosDigitos = (n) => String(n).padStart(2, '0');

/** "4:59" o "1:50:43" a partir de segundos. */
export const formatearDuracion = (segundos) => {
  const total = Math.round(segundos);
  const [h, m, s] = [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60];
  return h > 0 ? `${h}:${dosDigitos(m)}:${dosDigitos(s)}` : `${m}:${dosDigitos(s)}`;
};

const conTimeout = (promesa) =>
  Promise.race([promesa, new Promise((resolve) => setTimeout(() => resolve(null), TIMEOUT_MS))]);

let youtubeApi = null;

/** Carga una sola vez el script oficial de YouTube y resuelve con `window.YT`. */
const cargarYoutubeApi = () => {
  if (youtubeApi) return youtubeApi;
  youtubeApi = new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const previo = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previo?.();
      resolve(window.YT);
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(script);
  });
  return youtubeApi;
};

/** Crea un reproductor oculto, lee la duración y lo destruye (no reproduce nada). */
const duracionYoutube = async (videoId) => {
  const YT = await cargarYoutubeApi();
  return new Promise((resolve) => {
    const contenedor = document.createElement('div');
    contenedor.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px;';
    document.body.appendChild(contenedor);
    const terminar = (valor, player) => {
      player?.destroy();
      contenedor.remove();
      resolve(valor);
    };
    const player = new YT.Player(contenedor, {
      videoId,
      host: 'https://www.youtube-nocookie.com',
      events: {
        onReady: (e) => terminar(e.target.getDuration() || null, player),
        onError: () => terminar(null, player),
      },
    });
  });
};

const duracionVimeo = async (url) => {
  const res = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`);
  if (!res.ok) return null;
  const data = await res.json();
  return data.duration ?? null;
};

const duracionArchivo = (src) =>
  new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => resolve(Number.isFinite(video.duration) ? video.duration : null);
    video.onerror = () => resolve(null);
    video.src = src;
  });

/** Segundos de duración, o null si no se pudo medir (enlace no válido, video privado, sin red o tiempo agotado). */
export const obtenerDuracionVideo = async (url) => {
  const video = parseVideoUrl(url);
  if (!video) return null;
  try {
    if (video.proveedor === 'YouTube') return await conTimeout(duracionYoutube(video.id));
    if (video.proveedor === 'Vimeo') return await conTimeout(duracionVimeo(url));
    return await conTimeout(duracionArchivo(video.src));
  } catch {
    return null;
  }
};
