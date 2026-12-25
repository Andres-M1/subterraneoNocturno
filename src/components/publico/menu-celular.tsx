"use client";

import { useRef } from "react";
import { LinkAdmin } from "./link-admin";
import { LinkInstagram } from "./link-instagram";
import { Logo } from "./logo";
import { MenuPrincipal } from "./menu-principal";

// Panel que se desliza desde la izquierda. Es un <dialog> nativo:
// el navegador ya lo cierra con Escape, oscurece el fondo y mantiene
// el foco adentro mientras está abierto.
export function MenuCelular() {
  const refPanel = useRef<HTMLDialogElement>(null);

  const abrir = () => refPanel.current?.showModal();
  const cerrar = () => refPanel.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-haspopup="dialog"
        className="inline-flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border border-linea-fuerte bg-superficie px-4 text-sm uppercase tracking-[0.15em]"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-acento" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path d="M4 7h16M4 12h16M4 17h10" />
        </svg>
        Menú
      </button>
      <dialog
        ref={refPanel}
        aria-label="Menú principal"
        // Un toque en el fondo oscurecido llega al propio <dialog>: se cierra.
        onClick={(evento) => {
          if (evento.target === evento.currentTarget) cerrar();
        }}
        className="panel-menu fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(20rem,85vw)] max-w-none border-r border-linea bg-fondo p-0 text-texto"
      >
        <div className="flex h-full flex-col gap-8 overflow-y-auto bg-linear-to-b from-superficie to-fondo px-5 py-6">
          <div className="flex items-start justify-between gap-4">
            <Logo className="w-36" />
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
          <nav aria-label="Secciones">
            <MenuPrincipal alElegir={cerrar} />
          </nav>
          {/* Igual que la barra de la computadora: Instagram (si está cargado) y Admin. */}
          <div className="mt-auto flex flex-col items-start gap-1 border-t border-linea pt-4">
            <LinkInstagram />
            <LinkAdmin />
          </div>
        </div>
      </dialog>
    </>
  );
}
