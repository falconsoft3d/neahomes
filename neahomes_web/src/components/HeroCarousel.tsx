'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import StarTrail from './StarTrail';
import type { Slide } from '@/lib/types';

const AUTOPLAY_MS = 6000;
const SWIPE_PX = 40;

/** Posición de cada slide respecto al activo: 0 = en pantalla, −1 izquierda, +1 derecha (con vuelta al final). */
function offsetOf(i: number, index: number, count: number): number {
  let o = (i - index + count) % count;
  if (o > count / 2) o -= count;
  return o;
}

/**
 * Carrusel de portada al estilo Tesla: foto a lo ancho (más baja que la pantalla), título arriba,
 * dos botones, paso lateral entre slides, flechas al pasar el ratón, puntos y deslizar con el dedo.
 */
export default function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback((i: number) => {
    setPrevIndex(index);
    setIndex((i + count) % count);
  }, [count, index]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, count, go]);

  const current = slides[index];

  return (
    <section
      className={`carousel theme-${current.theme}`}
      aria-roledescription="carrusel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > SWIPE_PX) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      {slides.map((s, i) => {
        const o = count > 1 ? offsetOf(i, index, count) : 0;
        const before = count > 1 ? offsetOf(i, prevIndex, count) : 0;
        // Los slides que saltan de un lado a otro lo hacen sin animación (no cruzan la pantalla)
        const jump = Math.abs(o - before) > 1;
        return (
          <div
            key={s.id}
            className={`carousel-slide${i === index ? ' is-active' : ''}`}
            style={{ transform: `translate3d(${o * 100}%, 0, 0)`, transition: jump ? 'none' : undefined }}
            aria-hidden={i !== index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${count}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/slides/${s.id}/image?v=${s.image_version}&w=1920`}
              srcSet={[1280, 1920, 2560].map((w) => `/api/slides/${s.id}/image?v=${s.image_version}&w=${w} ${w}w`).join(', ')}
              sizes="100vw"
              alt=""
              loading="eager"
              fetchPriority={i === 0 ? 'high' : 'auto'}
              decoding="async"
            />
          </div>
        );
      })}

      <StarTrail />

      <div className="carousel-copy" key={current.id}>
        <div className="carousel-text">
          <h1>{current.title}</h1>
          {current.subtitle && <p>{current.subtitle}</p>}
        </div>
        <div className="carousel-actions">
          {current.button1_text && (
            <Link href={current.button1_url || '/encargar'} className="btn btn-primary">{current.button1_text}</Link>
          )}
          {current.button2_text && (
            <Link href={current.button2_url || '/'} className="btn btn-white">{current.button2_text}</Link>
          )}
        </div>
      </div>

      {count > 1 && (
        <>
          <button type="button" className="carousel-arrow prev" onClick={() => go(index - 1)} aria-label="Anterior">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          </button>
          <button type="button" className="carousel-arrow next" onClick={() => go(index + 1)} aria-label="Siguiente">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          </button>
          <div className="carousel-dots">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={i === index ? 'is-active' : ''}
                onClick={() => go(i)}
                aria-label={`Ir al slide ${i + 1}`}
                aria-current={i === index}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
