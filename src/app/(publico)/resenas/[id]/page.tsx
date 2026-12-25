import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { estiloChip, estiloEtiqueta } from "@/components/publico/estilos";
import { ImagenAmpliable } from "@/components/publico/imagen-ampliable";
import { obtenerIdBandaPorNombre, obtenerResena } from "@/lib/resenas";
import { esquemaIdNumero } from "@/lib/validaciones";

async function buscarResena(params: PageProps<"/resenas/[id]">["params"]) {
  const id = esquemaIdNumero.safeParse((await params).id);
  return id.success ? obtenerResena(id.data) : null;
}

export async function generateMetadata({ params }: PageProps<"/resenas/[id]">): Promise<Metadata> {
  const resena = await buscarResena(params);
  return resena
    ? { title: `${resena.disco} (${resena.banda}) · Reseñas · Subterráneo Nocturno` }
    : {};
}

async function ContenidoResena({ params }: PageProps<"/resenas/[id]">) {
  const resena = await buscarResena(params);
  if (!resena) notFound();
  // Si la banda está cargada en Bandas, el nombre lleva a su página.
  const idBanda = await obtenerIdBandaPorNombre(resena.banda);

  return (
    <article className="flex flex-col gap-8">
      <header className="flex min-w-0 flex-col items-start gap-5">
        <p className={estiloEtiqueta}>Reseña</p>
        <h1 className="font-titulo text-6xl uppercase leading-[0.9] break-words sm:text-7xl">
          {resena.disco}
        </h1>
        <p className="text-lg font-bold uppercase tracking-wide break-words">
          {idBanda ? (
            <Link
              href={`/bandas/${idBanda}`}
              className="inline-flex min-h-11 items-center gap-2 text-acento-texto underline-offset-4 hover:underline"
            >
              {resena.banda}
              <span aria-hidden="true">→</span>
            </Link>
          ) : (
            resena.banda
          )}
        </p>
        <ul className="flex flex-wrap gap-2" aria-label="Datos del disco">
          <li className={estiloChip}>{resena.anio}</li>
          <li className={estiloChip}>{resena.pais}</li>
        </ul>
      </header>

      {/* La reseña viene en la imagen: se muestra grande y se amplía al tocarla. */}
      <div className="resplandor-rojo w-full max-w-3xl">
        <ImagenAmpliable
          url={resena.imagenUrl}
          descripcion={`Reseña de ${resena.disco}, de ${resena.banda}`}
          forma="completa"
          sizes="(min-width: 1024px) 768px, 95vw"
          precargar
        />
      </div>
    </article>
  );
}

export default function PaginaResena(props: PageProps<"/resenas/[id]">) {
  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/resenas"
        className="inline-flex min-h-11 items-center gap-2 self-start text-xs uppercase tracking-[0.2em] text-apagado hover:text-texto"
      >
        <span aria-hidden="true" className="text-acento">←</span>
        Todas las reseñas
      </Link>
      <Suspense fallback={<p className="text-apagado">Cargando…</p>}>
        <ContenidoResena {...props} />
      </Suspense>
    </div>
  );
}
