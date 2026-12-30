"use client";

import Image from "next/image";
import { useActionState } from "react";
import { cambiarTema } from "@/app/admin/(panel)/apariencia/acciones";
import { LOGO_POR_TEMA, TUNEL_POR_TEMA } from "@/lib/imagenes-tema";
import type { Tema } from "@/lib/validaciones";
import { Boton } from "./boton";
import { estiloTarjeta } from "./estilos-panel";
import { MensajeError } from "./piezas-panel";

const TEMAS: { id: Tema; nombre: string }[] = [
  { id: "turquesa", nombre: "Turquesa" },
  { id: "rojo", nombre: "Rojo y negro" },
  { id: "naranja", nombre: "Naranja y negro" },
];

// Las tarjetas de Apariencia: cómo se ve cada tema, cuál está en uso y el
// botón para usar otro.
export function SelectorTema({ temaEnUso }: { temaEnUso: Tema }) {
  const [estado, cambiar, cambiando] = useActionState(cambiarTema, {});

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-6 md:grid-cols-3 md:gap-4">
        {TEMAS.map(({ id, nombre }) => {
          const enUso = id === temaEnUso;
          return (
            <li
              key={id}
              className={`${estiloTarjeta} flex flex-col gap-4 p-4 ${enUso ? "ring-1 ring-acento" : ""}`}
            >
              <MuestraTema tema={id} />
              <h2 className="font-titulo text-2xl uppercase tracking-wide text-texto">{nombre}</h2>
              {enUso ? (
                <p className="flex min-h-11 items-center gap-2 font-bold text-acento-texto">
                  <span aria-hidden="true">✓</span> En uso
                </p>
              ) : (
                <form action={cambiar}>
                  <input type="hidden" name="tema" value={id} />
                  <Boton
                    type="submit"
                    variante="principal"
                    disabled={cambiando}
                    className="w-full"
                  >
                    {cambiando ? "Cambiando…" : "Usar este tema"}
                    <span className="sr-only">: {nombre}</span>
                  </Boton>
                </form>
              )}
            </li>
          );
        })}
      </ul>
      <MensajeError>{estado.error}</MensajeError>
      <p role="status" className="font-semibold text-acento-texto empty:hidden">
        {estado.guardado && !cambiando && "Listo, el sitio ya tiene los colores nuevos."}
      </p>
    </div>
  );
}

// Dibujo en chico del inicio del sitio. Es decorativo: data-tema hace que use
// los colores de ese tema, aunque el panel esté en otro. Es un contenedor
// (@container): en una tarjeta angosta, las letras y el botón se achican.
function MuestraTema({ tema }: { tema: Tema }) {
  return (
    <div
      data-tema={tema}
      aria-hidden="true"
      className="@container relative flex aspect-4/3 items-center gap-3 overflow-hidden rounded-sm border border-linea-fuerte bg-fondo p-3"
    >
      <Image src={TUNEL_POR_TEMA[tema]} alt="" fill sizes="(min-width: 768px) 260px, 90vw" className="object-cover" />
      <span className="absolute inset-0 bg-linear-to-tr from-fondo/95 via-fondo/60 to-fondo/5" />
      <Image src={LOGO_POR_TEMA[tema]} alt="" sizes="160px" className="relative h-auto w-2/5" />
      <span className="relative flex min-w-0 flex-1 flex-col items-start gap-2">
        <span className="text-[0.65rem] font-bold uppercase text-acento-texto @[12rem]:tracking-[0.1em]">Último número</span>
        <span className="font-titulo text-2xl uppercase leading-none text-texto">Título</span>
        <span className="hidden text-xs text-apagado @[12rem]:inline">Texto de ejemplo</span>
        <span className="rounded-sm bg-acento px-2 py-1.5 text-[0.65rem] font-bold @[12rem]:px-3 @[12rem]:text-xs text-sobre-acento">Ver número</span>
      </span>
    </div>
  );
}
