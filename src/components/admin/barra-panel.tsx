"use client";

import Link from "next/link";
import { type ReactNode, useRef } from "react";
import { salir } from "@/app/admin/acciones";
import { IconoMenu } from "@/components/publico/iconos-menu";
import { Logo } from "@/components/publico/logo";
import { SeparadorMetal } from "@/components/publico/separador-metal";
import { MenuPanel } from "./menu-panel";

// Barra del panel, igual a la del sitio: en computadora queda fija a la
// izquierda; en el celular, el mismo contenido va en un panel que se desliza
// (estilos .panel-menu en globals.css).

// Recuadro fino turquesa con la palabra "ADMIN", debajo del logo.
export function RecuadroAdmin() {
  return (
    <span className="inline-flex items-center border border-acento/45 py-1 pr-[calc(1rem-0.45em)] pl-4 text-xs font-bold tracking-[0.45em] text-acento-texto">
      ADMIN
    </span>
  );
}

const estiloOpcionAbajo =
  "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-sm px-3 text-sm text-texto transition-colors hover:bg-superficie hover:text-acento-texto";

// "Ver el sitio" y "Cerrar sesión", al pie de la barra.
function OpcionesAbajo({ alElegir }: { alElegir?: () => void }) {
  return (
    <div className="flex flex-col gap-1 border-t border-linea px-2 pt-3 pb-3">
      <Link href="/" onClick={alElegir} className={estiloOpcionAbajo}>
        <IconoMenu nombre="verSitio" />
        Ver el sitio
      </Link>
      <form action={salir}>
        <button type="submit" className={estiloOpcionAbajo}>
          <IconoMenu nombre="salir" />
          Cerrar sesión
        </button>
      </form>
    </div>
  );
}

type PropsBarra = {
  // Mensajes sin leer, armado en el servidor (layout del panel).
  contadorMensajes?: ReactNode;
  // Lo mismo, para el botón "Menú" del celular (con otro texto oculto).
  contadorBotonMenu?: ReactNode;
};

export function BarraLateralPanel({ contadorMensajes }: PropsBarra) {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-(--ancho-barra) flex-col overflow-y-auto overflow-x-hidden border-r border-linea bg-linear-to-b from-superficie/90 to-fondo/80 shadow-[8px_0_30px_-20px_rgb(0_0_0/1)] lg:flex">
      <div className="flex flex-col items-center gap-4 px-5 pt-8 pb-5 text-center pantalla-baja:gap-3 pantalla-baja:pt-4 pantalla-baja:pb-3">
        <Link href="/admin" aria-label="Inicio del panel" className="inline-flex">
          <Logo sinLink className="w-40 pantalla-baja:w-28" />
        </Link>
        <RecuadroAdmin />
      </div>
      <div className="px-5">
        <SeparadorMetal />
      </div>
      <nav aria-label="Secciones del panel" className="px-3 py-6 pantalla-baja:py-3">
        <MenuPanel contadorMensajes={contadorMensajes} />
      </nav>
      <div className="mt-auto">
        <OpcionesAbajo />
      </div>
    </aside>
  );
}

// Solo en celular y tablet: barra de arriba con el nombre y el botón "Menú".
export function BarraSuperiorPanel({ contadorMensajes, contadorBotonMenu }: PropsBarra) {
  const refPanel = useRef<HTMLDialogElement>(null);
  const abrir = () => refPanel.current?.showModal();
  const cerrar = () => refPanel.current?.close();

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-linea bg-fondo px-4 py-3 shadow-[0_10px_24px_-16px_rgb(0_0_0/1)] lg:hidden">
      <Link href="/admin" aria-label="Inicio del panel" className="flex items-center gap-3">
        <Logo variante="texto" sinLink />
        <RecuadroAdmin />
      </Link>
      <button
        type="button"
        onClick={abrir}
        aria-haspopup="dialog"
        className="inline-flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border border-linea-fuerte bg-superficie px-4 text-sm uppercase tracking-[0.15em] hover:border-acento/70"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-acento" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path d="M4 7h16M4 12h16M4 17h10" />
        </svg>
        Menú
        {contadorBotonMenu}
      </button>
      <dialog
        ref={refPanel}
        aria-label="Secciones del panel"
        // Un toque en el fondo oscurecido llega al propio <dialog>: se cierra.
        onClick={(evento) => {
          if (evento.target === evento.currentTarget) cerrar();
        }}
        className="panel-menu fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(20rem,85vw)] max-w-none border-r border-linea bg-fondo p-0 text-texto"
      >
        <div className="flex h-full flex-col gap-6 overflow-y-auto bg-linear-to-b from-superficie to-fondo pt-6">
          <div className="flex items-start justify-between gap-4 px-5">
            <div className="flex flex-col items-start gap-3">
              <Logo sinLink className="w-32" />
              <RecuadroAdmin />
            </div>
            <button
              type="button"
              onClick={cerrar}
              // Al abrir, el foco va acá: Enter o espacio cierran enseguida.
              autoFocus
              aria-label="Cerrar menú"
              className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-linea-fuerte"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <nav aria-label="Secciones del panel" className="px-3">
            <MenuPanel alElegir={cerrar} contadorMensajes={contadorMensajes} />
          </nav>
          <div className="mt-auto">
            <OpcionesAbajo alElegir={cerrar} />
          </div>
        </div>
      </dialog>
    </header>
  );
}
