"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { IconoMenu, type NombreIcono } from "@/components/publico/iconos-menu";

// Secciones del panel. Para sumar una, agregá una línea acá.
export const SECCIONES_PANEL: { href: string; texto: string; icono: NombreIcono }[] = [
  { href: "/admin", texto: "Inicio", icono: "inicio" },
  { href: "/admin/numeros", texto: "Números", icono: "ediciones" },
  { href: "/admin/agenda", texto: "Agenda", icono: "agenda" },
  { href: "/admin/noticias", texto: "Noticias", icono: "noticias" },
  { href: "/admin/bandas", texto: "Bandas", icono: "bandas" },
  { href: "/admin/resenas", texto: "Reseñas", icono: "resenas" },
  { href: "/admin/ilustradores", texto: "Ilustradores", icono: "ilustradores" },
  { href: "/admin/notas", texto: "Notas", icono: "notas" },
];

// Inicio solo cuando es exactamente /admin; las demás incluyen sus
// subpáginas (por ejemplo, /admin/numeros/nuevo dentro de Números).
function esSeccionActiva(rutaActual: string, href: string) {
  if (href === "/admin") return rutaActual === "/admin";
  return rutaActual === href || rutaActual.startsWith(`${href}/`);
}

type Props = {
  // El menú del celular lo usa para cerrarse al elegir una opción.
  alElegir?: () => void;
};

function ListaSecciones({ rutaActual, alElegir }: Props & { rutaActual: string | null }) {
  return (
    <ul className="flex flex-col gap-1">
      {SECCIONES_PANEL.map((seccion) => {
        const activa = rutaActual !== null && esSeccionActiva(rutaActual, seccion.href);
        return (
          <li key={seccion.href}>
            <Link
              href={seccion.href}
              onClick={alElegir}
              aria-current={activa ? "page" : undefined}
              className={`flex min-h-12 items-center gap-4 rounded-sm border-l-2 px-3 text-sm uppercase tracking-[0.15em] transition-colors pantalla-baja:min-h-10 ${
                activa
                  ? "border-acento bg-linear-to-r from-acento/15 to-transparent text-acento-texto"
                  : "border-transparent text-texto hover:bg-superficie hover:text-acento-texto"
              }`}
            >
              <IconoMenu nombre={seccion.icono} />
              {seccion.texto}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SeccionesConRutaActual({ alElegir }: Props) {
  return <ListaSecciones rutaActual={usePathname()} alElegir={alElegir} />;
}

export function MenuPanel({ alElegir }: Props) {
  return (
    <Suspense fallback={<ListaSecciones rutaActual={null} alElegir={alElegir} />}>
      <SeccionesConRutaActual alElegir={alElegir} />
    </Suspense>
  );
}
