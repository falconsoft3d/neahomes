'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import NeaLogo from './NeaLogo';

/** Tiempo máximo de espera: si una imagen no llega, la página se muestra igualmente. */
const MAX_WAIT_MS = 15000;
const FADE_MS = 600;

/**
 * Tapa la página con una pantalla de «Cargando» hasta que todas las imágenes de su contenido
 * están descargadas (o fallan), y entonces la muestra con un fundido.
 * Las imágenes de dentro deben cargarse con loading="eager": las «lazy» no se descargan mientras están tapadas.
 */
export default function PageLoader({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const imgs = Array.from(host.querySelectorAll('img'));
    let loaded = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setProgress(1);
      setReady(true);
    };
    const step = () => {
      loaded += 1;
      setProgress(imgs.length ? loaded / imgs.length : 1);
      if (loaded >= imgs.length) finish();
    };
    if (imgs.length === 0) finish();
    const cleanups = imgs.map((img) => {
      // complete también es true si la imagen falló: no se queda esperando
      if (img.complete) {
        step();
        return () => {};
      }
      const on = () => step();
      img.addEventListener('load', on, { once: true });
      img.addEventListener('error', on, { once: true });
      return () => {
        img.removeEventListener('load', on);
        img.removeEventListener('error', on);
      };
    });
    const timer = window.setTimeout(finish, MAX_WAIT_MS);
    return () => {
      window.clearTimeout(timer);
      cleanups.forEach((c) => c());
    };
  }, []);

  // Sin scroll mientras carga; el velo se quita del DOM al acabar el fundido
  useEffect(() => {
    const root = document.documentElement;
    if (!ready) {
      root.classList.add('is-page-loading');
      return () => root.classList.remove('is-page-loading');
    }
    root.classList.remove('is-page-loading');
    const t = window.setTimeout(() => setGone(true), FADE_MS);
    return () => window.clearTimeout(t);
  }, [ready]);

  return (
    <>
      {!gone && (
        <div className={`page-loader${ready ? ' is-done' : ''}`} role="status" aria-live="polite" aria-busy={!ready}>
          <div className="page-loader-box">
            <NeaLogo className="page-loader-logo" strokePx={1.8} homesScale={1.3} />
            <span className="page-loader-text">Cargando</span>
            <span className="page-loader-bar" aria-hidden>
              <span style={{ transform: `scaleX(${Math.max(0.06, progress)})` }} />
            </span>
          </div>
        </div>
      )}
      <noscript>
        <style>{'.page-loader{display:none!important}.page-content{opacity:1!important}'}</style>
      </noscript>
      <div ref={ref} className={`page-content${ready ? ' is-ready' : ''}`}>
        {children}
      </div>
    </>
  );
}
