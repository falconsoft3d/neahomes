'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import HouseIllustration from './HouseIllustration';

export type ModelCard = {
  id: number;
  name: string;
  imageVersion: number;
  m2: number;
  /** Etiqueta pequeña arriba a la izquierda, p. ej. «40 m² · Entrega desde abril de 2027». */
  label: string;
  /** Precio «desde» ya formateado. */
  price: string;
  /** Cuota mensual ya formateada (o vacío). */
  monthly: string;
};

/**
 * Modelos al estilo Tesla: tarjetas grandes con foto a sangre, nombre y precio encima,
 * dos botones, desplazamiento lateral (con el dedo o con flechas) y puntos de posición.
 */
export default function ModelsCarousel({ models, fallbackColor }: { models: ModelCard[]; fallbackColor?: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [visible, setVisible] = useState(false);

  const cardStep = () => {
    const track = trackRef.current;
    const first = track?.children[0] as HTMLElement | undefined;
    if (!track || !first) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
    return first.getBoundingClientRect().width + gap;
  };

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const step = cardStep();
    setActive(step ? Math.min(models.length - 1, Math.round(track.scrollLeft / step)) : 0);
    setAtStart(track.scrollLeft < 8);
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 8);
  }, [models.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      track.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  // Las tarjetas entran con un fundido suave al llegar a la sección
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setVisible(true); return; }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scrollToCard = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: i * cardStep(), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div ref={sectionRef} className={`models${visible ? ' is-visible' : ''}`}>
      <div ref={trackRef} className="models-track" role="list">
        {models.map((m, i) => (
          <article
            key={m.id}
            role="listitem"
            className={`model-card${m.imageVersion > 0 ? '' : ' no-photo'}`}
            style={{ transitionDelay: `${Math.min(i, 3) * 90}ms` }}
          >
            {m.imageVersion > 0 ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="model-card-img"
                src={`/api/modelos/${m.id}/image?v=${m.imageVersion}&w=1280`}
                srcSet={[800, 1280, 1920].map((w) => `/api/modelos/${m.id}/image?v=${m.imageVersion}&w=${w} ${w}w`).join(', ')}
                sizes="(max-width: 720px) 88vw, 50vw"
                alt={m.name}
                loading="eager"
                decoding="async"
              />
            ) : (
              <HouseIllustration className="model-card-img" m2={m.m2 || 70} forma="plana" color={fallbackColor} showDimension={false} />
            )}
            {m.label && <p className="model-card-label">{m.label}</p>}
            <div className="model-card-body">
              <h3>{m.name}</h3>
              <p>
                Desde {m.price}
                {m.monthly && <> · o <strong>{m.monthly}/mes</strong>*</>}
              </p>
              <div className="model-card-actions">
                <Link href={`/encargar?modelo=${m.id}`} className="btn btn-primary">Encargar</Link>
                <Link href="/contacto" className="btn btn-white">Pedir información</Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {models.length > 1 && (
        <>
          <button type="button" className="models-arrow prev" onClick={() => scrollToCard(active - 1)} disabled={atStart} aria-label="Modelo anterior">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          </button>
          <button type="button" className="models-arrow next" onClick={() => scrollToCard(active + 1)} disabled={atEnd} aria-label="Modelo siguiente">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          </button>
          <div className="models-dots">
            {models.map((m, i) => (
              <button
                key={m.id}
                type="button"
                className={i === active ? 'is-active' : ''}
                onClick={() => scrollToCard(i)}
                aria-label={`Ver ${m.name}`}
                aria-current={i === active}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
