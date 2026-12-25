import Link from "next/link";

// Link chico y gris al panel. /admin sigue pidiendo login: mostrarlo no
// abre nada.
export function LinkAdmin() {
  return (
    <Link
      href="/admin"
      className="inline-flex min-h-11 items-center text-xs tracking-[0.15em] text-apagado hover:text-texto"
    >
      Admin
    </Link>
  );
}
