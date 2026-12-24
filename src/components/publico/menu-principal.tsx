"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { MENU_PRINCIPAL, esRutaActiva } from "@/lib/sitio";

type Props = {
  // El menú del celular lo usa para cerrarse al elegir una opción.
  alElegir?: () => void;
};

// En rutas con partes variables (como /numeros/<id>) la ruta exacta solo se
// conoce al pedir la página: hasta entonces se muestra el menú sin marcar.
export function MenuPrincipal({ alElegir }: Props) {
  return (
    <Suspense fallback={<ListaMenu rutaActual={null} alElegir={alElegir} />}>
      <MenuConRutaActual alElegir={alElegir} />
    </Suspense>
  );
}

function MenuConRutaActual({ alElegir }: Props) {
  return <ListaMenu rutaActual={usePathname()} alElegir={alElegir} />;
}

function ListaMenu({ rutaActual, alElegir }: Props & { rutaActual: string | null }) {
  return (
    <ul className="flex flex-col">
      {MENU_PRINCIPAL.map((opcion) => {
        const activa = rutaActual !== null && esRutaActiva(rutaActual, opcion.href);
        return (
          <li key={opcion.href}>
            <Link
              href={opcion.href}
              onClick={alElegir}
              aria-current={activa ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 text-sm uppercase tracking-[0.15em] transition-colors ${
                activa ? "text-acento-texto" : "text-texto hover:text-acento-texto"
              }`}
            >
              {/* Marca roja de la sección actual; ocupa lugar siempre para no mover el texto. */}
              <span
                aria-hidden="true"
                className={`h-px w-4 ${activa ? "bg-acento" : "bg-transparent"}`}
              />
              {opcion.texto}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
