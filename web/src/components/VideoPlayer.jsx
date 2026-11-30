import React from 'react';
import { Video, ExternalLink } from 'lucide-react';
import { parseVideoUrl } from '../utils/video';

const Marcador = ({ children }) => (
  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-800 to-slate-900 text-white">
    <Video className="w-12 h-12 text-slate-500 mb-2" aria-hidden="true" />
    {children}
  </div>
);

/** Reproductor 16:9 a partir de una URL: iframe para YouTube/Vimeo, <video> para archivos; marcador si no hay video. */
export const VideoPlayer = ({ url, titulo = 'Video de la lección', vacio = 'Esta lección no incluye video' }) => {
  const video = parseVideoUrl(url);

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900 aspect-video shadow-inner">
      {video?.tipo === 'iframe' && (
        <iframe
          src={video.src}
          title={titulo}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      )}
      {video?.tipo === 'archivo' && (
        <video src={video.src} title={titulo} controls preload="metadata" className="w-full h-full bg-black">
          Tu navegador no puede reproducir este video.
        </video>
      )}
      {!video && !url && <Marcador><p className="text-sm text-slate-400">{vacio}</p></Marcador>}
      {!video && url && (
        <Marcador>
          <p className="text-sm font-medium mb-3">Este enlace no se puede reproducir aquí</p>
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-xs text-indigo-300 hover:text-white underline">
            Abrir en una pestaña nueva <ExternalLink className="w-3.5 h-3.5 ml-1" />
          </a>
        </Marcador>
      )}
    </div>
  );
};

export default VideoPlayer;
