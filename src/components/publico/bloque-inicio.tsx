import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  titulo: string;
  // "Ver todas" u otro texto, a la página de la sección.
  enlace?: { href: string; texto: string };
  // Cómo se estira en la fila del inicio (ver PaginaInicio).
  className?: string;
  children: ReactNode;
};

// Bloque del inicio: borde fino, título chico y link a la sección.
// Es un contenedor (@container): lo de adentro se acomoda a su ancho, no al
// de la pantalla, porque el mismo bloque puede quedar angosto o ancho.
export function BloqueInicio({ titulo, enlace, className = "", children }: Props) {
  const idTitulo = `bloque-${titulo.toLowerCase().normalize("NFD").replace(/[^a-z]+/g, "-")}`;
  return (
    <section
      aria-labelledby={idTitulo}
      className={`bloque-zine @container flex min-w-0 flex-col gap-4 rounded-sm p-4 sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2
          id={idTitulo}
          className="font-titulo text-2xl uppercase leading-none tracking-wide text-texto"
        >
          {titulo}
        </h2>
        {enlace && (
          <Link
            href={enlace.href}
            className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-acento-texto hover:underline"
          >
            {enlace.texto}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
