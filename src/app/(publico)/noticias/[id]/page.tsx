import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { estiloBotonSecundario, estiloChip, estiloEtiqueta } from "@/components/publico/estilos";
import { FlechaAcento } from "@/components/publico/flecha-acento";
import { ImagenAmpliable } from "@/components/publico/imagen-ampliable";
import { fechaLarga } from "@/lib/fechas";
import { obtenerNoticia } from "@/lib/noticias";
import { esquemaIdNumero } from "@/lib/validaciones";

async function buscarNoticia(params: PageProps<"/noticias/[id]">["params"]) {
  const id = esquemaIdNumero.safeParse((await params).id);
  return id.success ? obtenerNoticia(id.data) : null;
}

export async function generateMetadata({ params }: PageProps<"/noticias/[id]">): Promise<Metadata> {
  const noticia = await buscarNoticia(params);
  return noticia ? { title: `${noticia.titulo} · Noticias · Subterráneo Nocturno` } : {};
}

async function ContenidoNoticia({ params }: PageProps<"/noticias/[id]">) {
  const noticia = await buscarNoticia(params);
  if (!noticia) notFound();

  return (
    <article className="flex flex-col gap-8">
      <header className="flex min-w-0 flex-col items-start gap-5">
        <p className={estiloEtiqueta}>Noticia</p>
        <h1 className="font-titulo text-5xl uppercase leading-[0.9] break-words sm:text-7xl">
          {noticia.titulo}
        </h1>
        <p className={estiloChip}>
          <time dateTime={noticia.fecha.toISOString().slice(0, 10)}>{fechaLarga(noticia.fecha)}</time>
        </p>
        {/* Texto común de React (nunca HTML); respeta los saltos de línea. */}
        {noticia.texto && (
          <p className="max-w-prose whitespace-pre-line break-words leading-relaxed text-texto/90">
            {noticia.texto}
          </p>
        )}
        {noticia.link && (
          <a
            href={noticia.link}
            target="_blank"
            rel="noopener noreferrer"
            className={estiloBotonSecundario}
          >
            Más información
            <FlechaAcento />
          </a>
        )}
      </header>

      {/* Grande y se amplía al tocarla, con zoom. */}
      <div className="resplandor w-full max-w-3xl">
        <ImagenAmpliable
          url={noticia.imagenUrl}
          descripcion={noticia.titulo}
          forma="completa"
          sizes="(min-width: 1024px) 768px, 95vw"
          precargar
        />
      </div>
    </article>
  );
}

export default function PaginaNoticia(props: PageProps<"/noticias/[id]">) {
  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/noticias"
        className="inline-flex min-h-11 items-center gap-2 self-start text-xs uppercase tracking-[0.2em] text-apagado hover:text-texto"
      >
        <span aria-hidden="true" className="text-acento">←</span>
        Todas las noticias
      </Link>
      <Suspense fallback={<p className="text-apagado">Cargando…</p>}>
        <ContenidoNoticia {...props} />
      </Suspense>
    </div>
  );
}
