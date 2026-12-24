"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { MENU_PRINCIPAL, esRutaActiva } from "@/lib/sitio";
import { IconoMenu } from "./iconos-menu";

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
    <ul className="flex flex-col gap-1">
      {MENU_PRINCIPAL.map((opcion) => {
        const activa = rutaActual !== null && esRutaActiva(rutaActual, opcion.href);
        return (
          <li key={opcion.href}>
            <Link
              href={opcion.href}
              onClick={alElegir}
              aria-current={activa ? "page" : undefined}
              className={`flex min-h-12 items-center gap-4 rounded-sm border-l-2 px-3 text-sm uppercase tracking-[0.15em] transition-colors ${
                activa
                  ? "border-acento bg-linear-to-r from-acento/15 to-transparent text-acento-texto"
                  : "border-transparent text-texto hover:bg-superficie hover:text-acento-texto"
              }`}
            >
              <IconoMenu nombre={opcion.icono ?? "generico"} />
              {opcion.texto}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
