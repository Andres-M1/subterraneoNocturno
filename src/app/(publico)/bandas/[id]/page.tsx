import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { estiloChip, estiloEtiqueta } from "@/components/publico/estilos";
import { LinksBanda } from "@/components/publico/links-banda";
import { NotasRelacionadas } from "@/components/publico/notas-relacionadas";
import { obtenerBanda } from "@/lib/bandas";
import { obtenerNotasDeBanda } from "@/lib/notas";
import { esquemaIdNumero } from "@/lib/validaciones";

async function buscarBanda(params: PageProps<"/bandas/[id]">["params"]) {
  const id = esquemaIdNumero.safeParse((await params).id);
  return id.success ? obtenerBanda(id.data) : null;
}

export async function generateMetadata({ params }: PageProps<"/bandas/[id]">): Promise<Metadata> {
  const banda = await buscarBanda(params);
  return banda ? { title: `${banda.nombre} · Bandas · Subterráneo Nocturno` } : {};
}

async function ContenidoBanda({ params }: PageProps<"/bandas/[id]">) {
  const banda = await buscarBanda(params);
  if (!banda) notFound();
  const notas = await obtenerNotasDeBanda(banda.id);

  return (
    <article className="grid items-start gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14">
      <div className="resplandor-rojo mx-auto w-full max-w-[22rem] md:max-w-none">
        {/* Logo o foto entera, con su proporción real. */}
        <Image
          src={banda.imagenUrl}
          alt={`Imagen de ${banda.nombre}`}
          width={600}
          height={600}
          preload
          sizes="(min-width: 1280px) 420px, (min-width: 768px) 38vw, 88vw"
          className="h-auto w-full rounded-sm border border-linea-fuerte bg-fondo shadow-[0_30px_60px_-25px_rgb(0_0_0/0.95)]"
        />
      </div>
      <div className="flex min-w-0 flex-col items-start gap-6">
        <p className={estiloEtiqueta}>Banda</p>
        <h1 className="font-titulo text-6xl uppercase leading-[0.9] break-words sm:text-7xl">
          {banda.nombre}
        </h1>
        <ul className="flex flex-wrap gap-2" aria-label="Datos de la banda">
          <li className={estiloChip}>{banda.genero}</li>
          <li className={estiloChip}>{banda.pais}</li>
        </ul>
        <p className="max-w-prose whitespace-pre-line leading-relaxed text-texto/90">
          {banda.descripcion}
        </p>
        <LinksBanda
          nombreBanda={banda.nombre}
          links={{
            instagram: banda.linkInstagram,
            bandcamp: banda.linkBandcamp,
            spotify: banda.linkSpotify,
            youtube: banda.linkYoutube,
            sitioWeb: banda.linkSitioWeb,
          }}
        />
        <NotasRelacionadas notas={notas} />
      </div>
    </article>
  );
}

export default function PaginaBanda(props: PageProps<"/bandas/[id]">) {
  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/bandas"
        className="inline-flex min-h-11 items-center gap-2 self-start text-xs uppercase tracking-[0.2em] text-apagado hover:text-texto"
      >
        <span aria-hidden="true" className="text-acento">←</span>
        Todas las bandas
      </Link>
      <Suspense fallback={<p className="text-apagado">Cargando…</p>}>
        <ContenidoBanda {...props} />
      </Suspense>
    </div>
  );
}
