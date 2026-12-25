"use client";

import Image from "next/image";
import { useRef } from "react";

type Props = {
  url: string;
  descripcion: string;
  // Solo la primera imagen visible de la página se precarga.
  precargar?: boolean;
};

// Imagen de una reseña que, al tocarla, se ve a todo el ancho y con más
// calidad, para leer la letra chica. A diferencia del flyer, no se achica para
// entrar en la pantalla: se desplaza hacia abajo. Se cierra tocando afuera,
// con la X o con Escape (<dialog> nativo).
export function ImagenAmpliable({ url, descripcion, precargar = false }: Props) {
  const refVisor = useRef<HTMLDialogElement>(null);
  const cerrar = () => refVisor.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => refVisor.current?.showModal()}
        aria-label={`Ver en grande: ${descripcion}`}
        className="group relative block w-full cursor-zoom-in rounded-sm border border-linea-fuerte bg-fondo"
      >
        <Image
          src={url}
          alt={descripcion}
          width={2800}
          height={2800}
          preload={precargar}
          sizes="(min-width: 1024px) 768px, 95vw"
          className="h-auto w-full rounded-sm"
        />
        <span className="absolute right-2 bottom-2 rounded-sm border border-linea-fuerte bg-fondo/85 px-2 py-1 text-[0.7rem] uppercase tracking-[0.15em] text-texto opacity-90 group-hover:border-acento">
          Ampliar
        </span>
      </button>
      <dialog
        ref={refVisor}
        aria-label={descripcion}
        onClick={(evento) => {
          if (evento.target === evento.currentTarget) cerrar();
        }}
        className="visor-flyer m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-transparent p-0"
      >
        <div
          onClick={(evento) => {
            if (evento.target === evento.currentTarget) cerrar();
          }}
          className="mx-auto flex min-h-full max-w-[1400px] flex-col items-end gap-3 p-2 sm:p-4"
        >
          <button
            type="button"
            onClick={cerrar}
            autoFocus
            aria-label="Cerrar"
            className="sticky top-0 z-10 inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-linea-fuerte bg-fondo text-texto"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <Image
            src={url}
            alt={descripcion}
            width={2800}
            height={2800}
            quality={90}
            sizes="(min-width: 1440px) 1400px, 100vw"
            className="h-auto w-full rounded-sm"
          />
        </div>
      </dialog>
    </>
  );
}
