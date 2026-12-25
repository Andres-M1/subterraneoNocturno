import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { estiloChip, estiloEtiqueta } from "@/components/publico/estilos";
import { LinksBanda } from "@/components/publico/links-banda";
import { NotasRelacionadas } from "@/components/publico/notas-relacionadas";
import { obtenerIlustrador } from "@/lib/ilustradores";
import { obtenerNotasDeIlustrador } from "@/lib/notas";
import { esquemaIdNumero } from "@/lib/validaciones";

async function buscarIlustrador(params: PageProps<"/ilustradores/[id]">["params"]) {
  const id = esquemaIdNumero.safeParse((await params).id);
  return id.success ? obtenerIlustrador(id.data) : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/ilustradores/[id]">): Promise<Metadata> {
  const ilustrador = await buscarIlustrador(params);
  return ilustrador
    ? { title: `${ilustrador.nombre} · El Arte Ilustrado del Metal · Subterráneo Nocturno` }
    : {};
}

async function ContenidoIlustrador({ params }: PageProps<"/ilustradores/[id]">) {
  const ilustrador = await buscarIlustrador(params);
  if (!ilustrador) notFound();
  const notas = await obtenerNotasDeIlustrador(ilustrador.id);

  return (
    <article className="grid items-start gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14">
      <div className="resplandor-rojo mx-auto w-full max-w-[22rem] md:max-w-none">
        {/* Foto u obra entera, con su proporción real. */}
        <Image
          src={ilustrador.imagenUrl}
          alt={`Imagen de ${ilustrador.nombre}`}
          width={600}
          height={600}
          preload
          sizes="(min-width: 1280px) 420px, (min-width: 768px) 38vw, 88vw"
          className="h-auto w-full rounded-sm border border-linea-fuerte bg-fondo shadow-[0_30px_60px_-25px_rgb(0_0_0/0.95)]"
        />
      </div>
      <div className="flex min-w-0 flex-col items-start gap-6">
        <p className={estiloEtiqueta}>Ilustrador</p>
        <h1 className="font-titulo text-6xl uppercase leading-[0.9] break-words sm:text-7xl">
          {ilustrador.nombre}
        </h1>
        <ul className="flex flex-wrap gap-2" aria-label="Datos del ilustrador">
          <li className={estiloChip}>{ilustrador.pais}</li>
        </ul>
        <p className="max-w-prose whitespace-pre-line leading-relaxed text-texto/90">
          {ilustrador.descripcion}
        </p>
        <LinksBanda
          nombreBanda={ilustrador.nombre}
          links={{
            instagram: ilustrador.linkInstagram,
            bandcamp: null,
            spotify: null,
            youtube: null,
            sitioWeb: ilustrador.linkSitioWeb,
          }}
        />
        <NotasRelacionadas notas={notas} />
      </div>
    </article>
  );
}

export default function PaginaIlustrador(props: PageProps<"/ilustradores/[id]">) {
  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/ilustradores"
        className="inline-flex min-h-11 items-center gap-2 self-start text-xs uppercase tracking-[0.2em] text-apagado hover:text-texto"
      >
        <span aria-hidden="true" className="text-acento">←</span>
        Todos los ilustradores
      </Link>
      <Suspense fallback={<p className="text-apagado">Cargando…</p>}>
        <ContenidoIlustrador {...props} />
      </Suspense>
    </div>
  );
}
