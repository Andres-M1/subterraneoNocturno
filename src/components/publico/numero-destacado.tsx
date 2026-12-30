import Image from "next/image";
import Link from "next/link";
import { fechaLarga } from "@/lib/fechas";
import { TUNEL_POR_TEMA } from "@/lib/imagenes-tema";
import type { NumeroPublico } from "@/lib/numeros";
import { obtenerTema } from "@/lib/tema";
import {
  estiloBotonPrincipal,
  estiloBotonSecundario,
  estiloChip,
  estiloChipAcento,
  estiloEtiqueta,
} from "./estilos";
import { FlechaAcento } from "./flecha-acento";

// Protagonista del inicio: el último número, bien grande.
export async function NumeroDestacado({ numero, className = "" }: { numero: NumeroPublico; className?: string }) {
  const tema = await obtenerTema();

  return (
    <section
      aria-labelledby="titulo-destacado"
      className={`bloque-zine @container relative overflow-hidden rounded-sm p-5 sm:p-8 ${className}`}
    >
      {/* Túnel de fondo. En el celular se oscurece hacia abajo, donde va el
          texto. Más ancho, queda con luz arriba a la derecha, al lado de la
          portada, y se oscurece abajo, donde va el texto. */}
      <Image
        src={TUNEL_POR_TEMA[tema]}
        alt=""
        fill
        sizes="(min-width: 1024px) 70vw, 100vw"
        className="object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-fondo/40 via-fondo/80 to-fondo/95 @xl:bg-linear-to-tr @xl:from-fondo/95 @xl:via-fondo/60 @xl:to-fondo/5"
      />

      {/* Angosto (celular): portada arriba a todo el ancho y texto abajo.
          Más ancho: portada a la izquierda, hasta el 60 % del ancho. El texto
          pide el 40 % restante (menos el espacio entre los dos) y 1 px más:
          al lado de una portada horizontal, que llega al 60 %, no entra y
          baja. Una vertical no pasa de un alto del 75 % del ancho del bloque,
          así queda más angosta que el 60 % y el texto entra al lado. */}
      <div className="relative flex flex-wrap items-center gap-8 @xl:gap-10">
        <div className="flex w-full justify-center @xl:w-auto @xl:max-w-[60%] @xl:justify-start">
          <Link
            href={`/numeros/${numero.id}`}
            className="resplandor relative inline-block max-w-full"
          >
            <span aria-hidden="true" className="cinta cinta-izquierda" />
            <span aria-hidden="true" className="cinta cinta-derecha" />
            {/* Portada entera, horizontal o vertical, con sus colores originales:
                toma el ancho disponible sin pasar de un alto máximo. */}
            <Image
              src={numero.portadaUrl}
              alt={`Portada del número ${numero.numero}`}
              width={600}
              height={840}
              preload
              sizes="(min-width: 1280px) 640px, (min-width: 768px) 60vw, 90vw"
              className="h-auto max-h-[32rem] w-auto max-w-full rounded-sm @xl:max-h-[min(32rem,75cqw)] border border-linea-fuerte shadow-[0_30px_60px_-25px_rgb(0_0_0/0.95)]"
            />
          </Link>
        </div>

        <div className="flex min-w-0 flex-[1_1_100%] flex-col @xl:flex-[1_1_calc(40%_-_2.5rem_+_1px)] items-start gap-5 [text-shadow:0_2px_12px_rgb(0_0_0/0.9)]">
          <p className={estiloEtiqueta}>Último número</p>
          <h1
            id="titulo-destacado"
            className="font-titulo text-5xl uppercase leading-[0.9] break-words [text-shadow:0_4px_24px_rgb(0_0_0/0.8)] @lg:text-6xl @5xl:text-7xl"
          >
            {numero.titulo}
          </h1>
          <ul className="flex flex-wrap gap-2" aria-label="Datos del número">
            <li className={estiloChipAcento}>N.º {numero.numero}</li>
            <li className={estiloChip}>{fechaLarga(numero.fecha)}</li>
          </ul>
          {numero.descripcion && (
            <p className="line-clamp-5 max-w-prose whitespace-pre-line leading-relaxed text-texto/90">
              {numero.descripcion}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Link href={`/numeros/${numero.id}`} className={estiloBotonPrincipal}>
              Ver número
            </Link>
            <Link href="/numeros" className={`${estiloBotonSecundario} max-w-full text-center`}>
              Todas las ediciones
              <FlechaAcento />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
