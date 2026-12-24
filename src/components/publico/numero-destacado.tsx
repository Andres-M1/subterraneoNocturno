import Image from "next/image";
import Link from "next/link";
import { fechaLarga } from "@/lib/fechas";
import type { NumeroPublico } from "@/lib/numeros";
import { estiloBotonPrincipal, estiloEtiqueta } from "./estilos";
import { FlechaRoja } from "./flecha-roja";

// El último número, en grande, en la página de inicio.
export function NumeroDestacado({ numero }: { numero: NumeroPublico }) {
  return (
    <section
      aria-labelledby="titulo-destacado"
      className="grid items-center gap-8 border-b border-linea pb-12 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12"
    >
      <Link href={`/numeros/${numero.id}`} className="mx-auto w-4/5 max-w-sm md:w-full">
        <Image
          src={numero.portadaUrl}
          alt={`Portada del número ${numero.numero}`}
          width={480}
          height={672}
          preload
          sizes="(min-width: 1024px) 380px, (min-width: 768px) 35vw, 80vw"
          className="h-auto w-full border border-linea"
        />
      </Link>
      <div className="flex flex-col items-start gap-6">
        <p className={estiloEtiqueta}>
          Último número · #{numero.numero}
        </p>
        <h1
          id="titulo-destacado"
          className="font-titulo text-5xl uppercase leading-[0.95] sm:text-6xl xl:text-7xl"
        >
          {numero.titulo}
        </h1>
        <p className="text-sm uppercase tracking-[0.15em] text-apagado">
          {fechaLarga(numero.fecha)}
        </p>
        {numero.descripcion && (
          <p className="max-w-prose whitespace-pre-line leading-relaxed">
            {numero.descripcion}
          </p>
        )}
        <Link href={`/numeros/${numero.id}`} className={estiloBotonPrincipal}>
          Ver número
          <FlechaRoja />
        </Link>
      </div>
    </section>
  );
}
