/**
 * Logotipo de NeaHomes en vectorial: tejado inclinado que cubre «NEA» y «HOMES» debajo.
 * Coordenadas sacadas del logotipo original (1600 × 800).
 *
 * - `homes`: muestra la palabra HOMES (false = solo el símbolo).
 * - `strokePx`: grosor fijo de línea en píxeles de pantalla; útil en tamaños pequeños,
 *   donde el trazo proporcional del original quedaría demasiado fino.
 * - `homesScale`: agranda HOMES respecto al original (para que se lea en la cabecera).
 */
type Props = {
  className?: string;
  homes?: boolean;
  strokePx?: number;
  homesScale?: number;
  title?: string;
};

export const NEA_MARK_PATHS = [
  'M280 355 L1285 185', // tejado
  'M398 337 V540', // N: palo izquierdo
  'M398 340 L656 526 L668 540 H1203 V199', // N: diagonal, suelo y pared derecha
  'M652 349 V522', // N: palo derecho
  'M708 349 V503', // E: palo
  'M703 353 H900', // E: barra de arriba
  'M703 427 H878', // E: barra central
  'M703 503 H900', // E: barra de abajo
  'M922 507 L1050 349 L1170 507', // Λ
];

export default function NeaLogo({ className, homes = true, strokePx, homesScale = 1, title }: Props) {
  const homesSize = 46 * homesScale;
  const bottom = homes ? 590 + homesSize : 552;
  const viewBox = `268 172 1030 ${bottom - 172}`;
  return (
    <svg
      viewBox={viewBox}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokePx ?? 10}
      strokeLinecap="butt"
      strokeLinejoin="miter"
    >
      {title && <title>{title}</title>}
      {NEA_MARK_PATHS.map((d) => (
        <path key={d} d={d} vectorEffect={strokePx ? 'non-scaling-stroke' : undefined} />
      ))}
      {homes && (
        <text
          x={800}
          y={590 + homesSize * 0.72}
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          fontSize={homesSize}
          fontWeight={300}
          letterSpacing={homesSize * 0.62}
          style={{ fontFamily: 'var(--font-sans), Helvetica, Arial, sans-serif' }}
        >
          {/* el espaciado añade hueco tras la última letra: se compensa desplazando el texto */}
          <tspan dx={homesSize * 0.31}>HOMES</tspan>
        </text>
      )}
    </svg>
  );
}
