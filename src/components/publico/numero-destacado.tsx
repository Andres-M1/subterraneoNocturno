import Image from "next/image";
import Link from "next/link";
import { fechaLarga } from "@/lib/fechas";
import type { NumeroPublico } from "@/lib/numeros";
import { estiloBotonPrincipal, estiloBotonSecundario, estiloChip, estiloChipAcento, estiloEtiqueta } from "./estilos";
import { FlechaRoja } from "./flecha-roja";

// El último número, en grande, en la página de inicio.
export function NumeroDestacado({ numero }: { numero: NumeroPublico }) {
  return (
    <section
      aria-labelledby="titulo-destacado"
      className="grid items-center gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14"
    >
      <Link
        href={`/numeros/${numero.id}`}
        className="resplandor-rojo mx-auto w-full max-w-[22rem] md:max-w-none"
      >
        {/* Portada entera, con su proporción real (vertical o cuadrada). */}
        <Image
          src={numero.portadaUrl}
          alt={`Portada del número ${numero.numero}`}
          width={600}
          height={840}
          preload
          sizes="(min-width: 1280px) 420px, (min-width: 768px) 38vw, 88vw"
          className="h-auto w-full rounded-sm border border-linea-fuerte shadow-[0_30px_60px_-25px_rgb(0_0_0/0.95)]"
        />
      </Link>

      <div className="flex min-w-0 flex-col items-start gap-6">
        <p className={estiloEtiqueta}>Último número</p>
        <h1
          id="titulo-destacado"
          className="font-titulo text-6xl uppercase leading-[0.9] break-words [text-shadow:0_4px_24px_rgb(0_0_0/0.8)] sm:text-7xl xl:text-8xl"
        >
          {numero.titulo}
        </h1>
        <ul className="flex flex-wrap gap-2" aria-label="Datos del número">
          <li className={estiloChipAcento}>
            N.º {numero.numero}
          </li>
          <li className={estiloChip}>{fechaLarga(numero.fecha)}</li>
        </ul>
        {numero.descripcion && (
          <p className="max-w-prose whitespace-pre-line leading-relaxed text-texto/90">
            {numero.descripcion}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Link href={`/numeros/${numero.id}`} className={estiloBotonPrincipal}>
            Ver número
          </Link>
          <Link href="/numeros" className={estiloBotonSecundario}>
            Todas las ediciones
            <FlechaRoja />
          </Link>
        </div>
      </div>
    </section>
  );
}
