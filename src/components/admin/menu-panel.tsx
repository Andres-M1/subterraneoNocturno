"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { IconoMenu, type NombreIcono } from "@/components/publico/iconos-menu";

// Al lado de esta sección va el número de mensajes sin leer.
const RUTA_MENSAJES = "/admin/mensajes";

// Secciones del panel. Para sumar una, agregá una línea acá.
export const SECCIONES_PANEL: { href: string; texto: string; icono: NombreIcono }[] = [
  { href: "/admin", texto: "Inicio", icono: "inicio" },
  { href: RUTA_MENSAJES, texto: "Mensajes", icono: "contacto" },
  { href: "/admin/numeros", texto: "Números", icono: "ediciones" },
  { href: "/admin/agenda", texto: "Agenda", icono: "agenda" },
  { href: "/admin/noticias", texto: "Noticias", icono: "noticias" },
  { href: "/admin/bandas", texto: "Bandas", icono: "bandas" },
  { href: "/admin/resenas", texto: "Reseñas", icono: "resenas" },
  { href: "/admin/ilustradores", texto: "Ilustradores", icono: "ilustradores" },
  { href: "/admin/notas", texto: "Notas", icono: "notas" },
  { href: "/admin/apariencia", texto: "Apariencia", icono: "apariencia" },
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
  // Número de mensajes sin leer (lo arma el servidor en el layout).
  contadorMensajes?: ReactNode;
};

function ListaSecciones({ rutaActual, alElegir, contadorMensajes }: Props & { rutaActual: string | null }) {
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
              className={`flex min-h-11 items-center gap-4 rounded-sm border-l-2 px-3 text-sm uppercase tracking-[0.15em] transition-colors pantalla-baja:min-h-10 ${
                activa
                  ? "border-acento bg-linear-to-r from-acento/15 to-transparent text-acento-texto"
                  : "border-transparent text-texto hover:bg-superficie hover:text-acento-texto"
              }`}
            >
              <IconoMenu nombre={seccion.icono} />
              {seccion.texto}
              {seccion.href === RUTA_MENSAJES && contadorMensajes && <span className="ml-auto">{contadorMensajes}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SeccionesConRutaActual(props: Props) {
  return <ListaSecciones rutaActual={usePathname()} {...props} />;
}

export function MenuPanel(props: Props) {
  return (
    <Suspense fallback={<ListaSecciones rutaActual={null} {...props} />}>
      <SeccionesConRutaActual {...props} />
    </Suspense>
  );
}
