"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

// Secciones del panel. Para sumar una, agregá una línea acá.
const SECCIONES_PANEL = [
  { href: "/admin", texto: "Números" },
  { href: "/admin/agenda", texto: "Agenda" },
  { href: "/admin/noticias", texto: "Noticias" },
  { href: "/admin/bandas", texto: "Bandas" },
  { href: "/admin/resenas", texto: "Reseñas" },
  { href: "/admin/ilustradores", texto: "Ilustradores" },
  { href: "/admin/notas", texto: "Notas" },
] as const;

function esSeccionActiva(rutaActual: string, href: string) {
  // "/admin" es Números: también incluye /admin/nuevo y /admin/<id>/editar.
  if (href === "/admin") {
    return !SECCIONES_PANEL.some(
      (seccion) => seccion.href !== "/admin" && rutaActual.startsWith(seccion.href),
    );
  }
  return rutaActual === href || rutaActual.startsWith(`${href}/`);
}

function ListaSecciones({ rutaActual }: { rutaActual: string | null }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {SECCIONES_PANEL.map((seccion) => {
        const activa = rutaActual !== null && esSeccionActiva(rutaActual, seccion.href);
        return (
          <li key={seccion.href}>
            <Link
              href={seccion.href}
              aria-current={activa ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded px-4 font-medium ${
                activa ? "bg-acento text-fondo" : "border border-texto/40 hover:border-texto"
              }`}
            >
              {seccion.texto}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SeccionesConRutaActual() {
  return <ListaSecciones rutaActual={usePathname()} />;
}

export function MenuPanel() {
  return (
    <nav aria-label="Secciones del panel">
      <Suspense fallback={<ListaSecciones rutaActual={null} />}>
        <SeccionesConRutaActual />
      </Suspense>
    </nav>
  );
}
