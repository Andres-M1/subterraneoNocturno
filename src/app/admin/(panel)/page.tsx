import Link from "next/link";
import { Suspense } from "react";
import { estiloTarjeta } from "@/components/admin/estilos-panel";
import { EncabezadoPanel } from "@/components/admin/piezas-panel";
import { IconoMenu, type NombreIcono } from "@/components/publico/iconos-menu";
import { exigirAdmin } from "@/lib/auth";

// Entrada del panel: accesos directos para agregar cada cosa.
const ACCESOS: { href: string; texto: string; icono: NombreIcono; lista: string; textoLista: string }[] = [
  { href: "/admin/numeros/nuevo", texto: "Agregar número", icono: "ediciones", lista: "/admin/numeros", textoLista: "Ver los números" },
  { href: "/admin/agenda/nuevo", texto: "Agregar recital", icono: "agenda", lista: "/admin/agenda", textoLista: "Ver la agenda" },
  { href: "/admin/noticias/nueva", texto: "Agregar noticia", icono: "noticias", lista: "/admin/noticias", textoLista: "Ver las noticias" },
  { href: "/admin/resenas/nueva", texto: "Agregar reseña", icono: "resenas", lista: "/admin/resenas", textoLista: "Ver las reseñas" },
  { href: "/admin/bandas/nueva", texto: "Agregar banda", icono: "bandas", lista: "/admin/bandas", textoLista: "Ver las bandas" },
  { href: "/admin/ilustradores/nuevo", texto: "Agregar ilustrador", icono: "ilustradores", lista: "/admin/ilustradores", textoLista: "Ver los ilustradores" },
  { href: "/admin/notas/nueva", texto: "Agregar nota", icono: "notas", lista: "/admin/notas", textoLista: "Ver las notas" },
];

async function Accesos() {
  await exigirAdmin();

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {ACCESOS.map((acceso) => (
        <li key={acceso.href} className={`${estiloTarjeta} flex flex-col`}>
          <Link
            href={acceso.href}
            className="group flex min-h-32 flex-1 items-center gap-5 rounded-sm p-5 transition-colors hover:bg-acento/10 active:bg-acento/15"
          >
            <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-sm border border-acento/60 text-acento-texto transition-colors group-hover:border-acento group-hover:bg-acento/10">
              <IconoMenu nombre={acceso.icono} className="h-9 w-9" />
              <span
                aria-hidden="true"
                className="absolute -right-2 -bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-acento text-sobre-acento"
              >
                <IconoMenu nombre="agregar" className="h-4 w-4" />
              </span>
            </span>
            <span className="font-titulo text-2xl uppercase leading-tight tracking-wide text-texto group-hover:text-acento-texto">
              {acceso.texto}
            </span>
          </Link>
          <Link
            href={acceso.lista}
            className="flex min-h-11 items-center border-t border-linea px-5 text-sm text-apagado transition-colors hover:text-acento-texto"
          >
            {acceso.textoLista} <span aria-hidden="true">&nbsp;→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function PaginaInicioPanel() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="¿Qué querés agregar?">
        Elegí una opción. Para cambiar o borrar algo que ya está, entrá a su sección en el menú.
      </EncabezadoPanel>
      <Suspense>
        <Accesos />
      </Suspense>
    </main>
  );
}
