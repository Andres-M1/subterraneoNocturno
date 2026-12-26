import Link from "next/link";

// Link chico al panel, con el mismo recuadro fino de "ADMIN" del panel pero
// más chico y tenue. /admin sigue pidiendo login: mostrarlo no abre nada.
export function LinkAdmin() {
  return (
    <Link href="/admin" className="group inline-flex min-h-11 items-center">
      <span className="border border-acento/25 py-0.5 pr-[calc(0.5rem-0.3em)] pl-2 text-[0.65rem] tracking-[0.3em] text-apagado transition-colors group-hover:border-acento/60 group-hover:text-acento-texto">
        ADMIN
      </span>
    </Link>
  );
}
