"use client";

import Image from "next/image";
import { useRef } from "react";

type Props = { flyerUrl: string; titulo: string };

// Miniatura del flyer que, al tocarla, lo muestra en grande sobre el fondo
// oscurecido. Se cierra tocando afuera, con la X o con Escape (<dialog> nativo).
export function FlyerAmpliable({ flyerUrl, titulo }: Props) {
  const refVisor = useRef<HTMLDialogElement>(null);
  const cerrar = () => refVisor.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => refVisor.current?.showModal()}
        aria-label={`Ver en grande el flyer de ${titulo}`}
        className="group relative block aspect-[4/5] w-full cursor-zoom-in bg-fondo"
      >
        {/* Flyer entero (object-contain), sea vertical o cuadrado. */}
        <Image
          src={flyerUrl}
          alt=""
          fill
          sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 92vw"
          className="object-contain"
        />
        <span className="absolute right-2 bottom-2 rounded-sm border border-linea-fuerte bg-fondo/85 px-2 py-1 text-[0.7rem] uppercase tracking-[0.15em] text-texto opacity-90 group-hover:border-acento">
          Ampliar
        </span>
      </button>
      <dialog
        ref={refVisor}
        aria-label={`Flyer de ${titulo}`}
        onClick={(evento) => {
          if (evento.target === evento.currentTarget) cerrar();
        }}
        className="visor-flyer m-auto max-h-none max-w-none bg-transparent p-0"
      >
        <div className="relative flex flex-col items-end gap-3">
          <button
            type="button"
            onClick={cerrar}
            autoFocus
            aria-label="Cerrar"
            className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-sm border border-linea-fuerte bg-fondo text-texto"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <Image
            src={flyerUrl}
            alt={`Flyer de ${titulo}`}
            width={1400}
            height={1750}
            sizes="(min-width: 1024px) 900px, 95vw"
            className="h-auto max-h-[calc(100dvh-6rem)] w-auto max-w-[min(95vw,900px)] rounded-sm object-contain"
          />
        </div>
      </dialog>
    </>
  );
}
