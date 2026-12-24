import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { estiloBotonPrincipal, estiloEtiqueta } from "@/components/publico/estilos";
import { FlechaRoja } from "@/components/publico/flecha-roja";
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
    <article className="grid items-start gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
      <Image
        src={numero.portadaUrl}
        alt={`Portada del número ${numero.numero}`}
        width={480}
        height={672}
        preload
        sizes="(min-width: 1024px) 380px, (min-width: 768px) 35vw, 80vw"
        className="mx-auto h-auto w-4/5 max-w-sm border border-linea md:w-full"
      />
      <div className="flex flex-col items-start gap-6">
        <p className={estiloEtiqueta}>Número {numero.numero}</p>
        <h1 className="font-titulo text-5xl uppercase leading-[0.95] sm:text-6xl">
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
        {/* Cada botón aparece solo si el número tiene ese link. */}
        <div className="flex flex-wrap gap-3">
          {numero.linkFlipbook && (
            <a
              href={numero.linkFlipbook}
              target="_blank"
              rel="noopener noreferrer"
              className={`${estiloBotonPrincipal} border-acento`}
            >
              Leer online
              <FlechaRoja />
            </a>
          )}
          {numero.linkCarpetaDrive && (
            <a
              href={numero.linkCarpetaDrive}
              target="_blank"
              rel="noopener noreferrer"
              className={estiloBotonPrincipal}
            >
              Ver o descargar PDF
              <FlechaRoja />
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
