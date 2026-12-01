import NeaLogo from './NeaLogo';

/** Pantalla de carga: logotipo dentro de un círculo que gira. Se usa al cargar y al cambiar de página. */
export default function LoaderScreen({ done = false }: { done?: boolean }) {
  return (
    <div className={`page-loader${done ? ' is-done' : ''}`} role="status" aria-live="polite" aria-busy={!done}>
      <div className="page-loader-box">
        <div className="page-loader-ring">
          <svg viewBox="0 0 100 100" className="page-loader-spinner" aria-hidden>
            <circle cx="50" cy="50" r="47" className="track" />
            <circle cx="50" cy="50" r="47" className="arc" pathLength={100} />
          </svg>
          <NeaLogo className="page-loader-logo" strokePx={1.6} homesScale={1.4} />
        </div>
        <span className="page-loader-text">Cargando</span>
      </div>
    </div>
  );
}
