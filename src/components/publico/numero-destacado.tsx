import Image from "next/image";
import Link from "next/link";
import { fechaLarga } from "@/lib/fechas";
import type { NumeroPublico } from "@/lib/numeros";
import {
  estiloBotonPrincipal,
  estiloBotonSecundario,
  estiloChip,
  estiloChipAcento,
  estiloEtiqueta,
} from "./estilos";
import { FlechaAcento } from "./flecha-acento";
import { SimboloRitual } from "./simbolo-ritual";

// Protagonista del inicio: el último número, bien grande.
export function NumeroDestacado({ numero, className = "" }: { numero: NumeroPublico; className?: string }) {
  return (
    <section
      aria-labelledby="titulo-destacado"
      className={`bloque-zine @container relative overflow-hidden rounded-sm p-5 sm:p-8 ${className}`}
    >
      {/* Símbolo tenue de fondo, detrás del texto. */}
      <SimboloRitual className="absolute -top-16 -right-16 h-72 w-72 opacity-[0.06]" />

      <div className="relative grid items-center gap-8 @xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @xl:gap-10">
        <Link
          href={`/numeros/${numero.id}`}
          className="resplandor relative mx-auto block w-full max-w-[20rem] @xl:max-w-none"
        >
          <span aria-hidden="true" className="cinta cinta-izquierda" />
          <span aria-hidden="true" className="cinta cinta-derecha" />
          {/* Portada entera, con su proporción real y sus colores originales. */}
          <Image
            src={numero.portadaUrl}
            alt={`Portada del número ${numero.numero}`}
            width={600}
            height={840}
            preload
            sizes="(min-width: 1280px) 360px, (min-width: 768px) 40vw, 85vw"
            className="h-auto w-full rounded-sm border border-linea-fuerte shadow-[0_30px_60px_-25px_rgb(0_0_0/0.95)]"
          />
        </Link>

        <div className="flex min-w-0 flex-col items-start gap-5">
          <p className={estiloEtiqueta}>Último número</p>
          <h1
            id="titulo-destacado"
            className="font-titulo text-5xl uppercase leading-[0.9] break-words [text-shadow:0_4px_24px_rgb(0_0_0/0.8)] @lg:text-6xl @4xl:text-7xl"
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
            <Link href="/numeros" className={estiloBotonSecundario}>
              Todas las ediciones
              <FlechaAcento />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
