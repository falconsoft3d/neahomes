'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import LoaderScreen from './LoaderScreen';

/** Tiempo máximo de espera: si una imagen no llega, la página se muestra igualmente. */
const MAX_WAIT_MS = 15000;
const FADE_MS = 600;

/**
 * Tapa la página con una pantalla de «Cargando» hasta que las imágenes de su contenido
 * están descargadas (o fallan), y entonces la muestra con un fundido.
 * Espera a las imágenes «eager» y a las «lazy» que caen en la primera pantalla
 * (las lazy de más abajo no se descargan hasta hacer scroll, así que no se esperan).
 */
export default function PageLoader({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const imgs = Array.from(host.querySelectorAll('img')).filter(
      (img) => img.loading !== 'lazy' || img.getBoundingClientRect().top < window.innerHeight,
    );
    let loaded = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setReady(true);
    };
    const step = () => {
      loaded += 1;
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
      {!gone && <LoaderScreen done={ready} />}
      <noscript>
        <style>{'.page-loader{display:none!important}.page-content{opacity:1!important}'}</style>
      </noscript>
      <div ref={ref} className={`page-content${ready ? ' is-ready' : ''}`}>
        {children}
      </div>
    </>
  );
}
