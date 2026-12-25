import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  estiloBotonPrincipal,
  estiloBotonSecundario,
  estiloChip,
  estiloChipAcento,
  estiloEtiqueta,
} from "@/components/publico/estilos";
import { FlechaAcento } from "@/components/publico/flecha-acento";
import { fechaLarga } from "@/lib/fechas";
import { obtenerNumeroPublico } from "@/lib/numeros";
import { esquemaIdNumero } from "@/lib/validaciones";

async function buscarNumero(params: PageProps<"/numeros/[id]">["params"]) {
  const id = esquemaIdNumero.safeParse((await params).id);
  return id.success ? obtenerNumeroPublico(id.data) : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/numeros/[id]">): Promise<Metadata> {
  const numero = await buscarNumero(params);
  return numero
    ? { title: `#${numero.numero} · ${numero.titulo} · Subterráneo Nocturno` }
    : {};
}

async function ContenidoNumero({ params }: PageProps<"/numeros/[id]">) {
  const numero = await buscarNumero(params);
  if (!numero) notFound();

  return (
    <article className="grid items-start gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14">
      <div className="resplandor mx-auto w-full max-w-[22rem] md:max-w-none">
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
      </div>
      <div className="flex min-w-0 flex-col items-start gap-6">
        <p className={estiloEtiqueta}>Edición</p>
        <h1 className="font-titulo text-6xl uppercase leading-[0.9] break-words sm:text-7xl">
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
        {/* Cada botón aparece solo si el número tiene ese link. */}
        <div className="flex flex-wrap gap-3">
          {numero.linkFlipbook && (
            <a
              href={numero.linkFlipbook}
              target="_blank"
              rel="noopener noreferrer"
              className={estiloBotonPrincipal}
            >
              Leer online
            </a>
          )}
          {numero.linkCarpetaDrive && (
            <a
              href={numero.linkCarpetaDrive}
              target="_blank"
              rel="noopener noreferrer"
              className={estiloBotonSecundario}
            >
              Ver o descargar PDF
              <FlechaAcento />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function PaginaDetalleNumero(props: PageProps<"/numeros/[id]">) {
  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/numeros"
        className="inline-flex min-h-11 items-center gap-2 self-start text-xs uppercase tracking-[0.2em] text-apagado hover:text-texto"
      >
        <span aria-hidden="true" className="text-acento">←</span>
        Todas las ediciones
      </Link>
      <Suspense fallback={<p className="text-apagado">Cargando…</p>}>
        <ContenidoNumero {...props} />
      </Suspense>
    </div>
  );
}
