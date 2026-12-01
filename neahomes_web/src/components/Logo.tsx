import Link from 'next/link';
import NeaLogo from './NeaLogo';

export default function Logo() {
  return (
    <Link href="/" className="logo" aria-label="NeaHomes, inicio">
      {/* En la cabecera HOMES va algo más grande y el trazo con grosor fijo para que se lea */}
      <NeaLogo className="logo-mark" strokePx={1.6} homesScale={2} />
    </Link>
  );
}
