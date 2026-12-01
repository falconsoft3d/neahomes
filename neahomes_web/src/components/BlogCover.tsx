import NeaLogo from './NeaLogo';

type Props = { id: number; version: number; alt: string; width?: number; className?: string };

/** Imagen del artículo (subida en Odoo); si no tiene, un fondo neutro con el logotipo. */
export default function BlogCover({ id, version, alt, width = 1200, className }: Props) {
  if (!version) {
    return (
      <div className={`blog-cover blog-cover-empty${className ? ` ${className}` : ''}`} aria-hidden>
        <NeaLogo className="blog-cover-logo" strokePx={1.6} homesScale={1.4} />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/api/blog/image/${id}?v=${version}&w=${width}`}
      alt={alt}
      className={`blog-cover${className ? ` ${className}` : ''}`}
      loading="lazy"
      decoding="async"
    />
  );
}
