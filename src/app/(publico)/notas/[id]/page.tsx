import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { estiloChip, estiloEtiqueta } from "@/components/publico/estilos";
import { ImagenAmpliable } from "@/components/publico/imagen-ampliable";
import { TextoNota } from "@/components/publico/texto-nota";
import { fechaLarga } from "@/lib/fechas";
import { obtenerNota } from "@/lib/notas";
import { esquemaIdNumero } from "@/lib/validaciones";

async function buscarNota(params: PageProps<"/notas/[id]">["params"]) {
  const id = esquemaIdNumero.safeParse((await params).id);
  return id.success ? obtenerNota(id.data) : null;
}

export async function generateMetadata({ params }: PageProps<"/notas/[id]">): Promise<Metadata> {
  const nota = await buscarNota(params);
  return nota ? { title: `${nota.titulo} · Notas · Subterráneo Nocturno` } : {};
}

async function ContenidoNota({ params }: PageProps<"/notas/[id]">) {
  const nota = await buscarNota(params);
  if (!nota) notFound();

  // Si quedó sin dueño (se borró su ilustrador o su banda), se muestra igual.
  const duenio = nota.ilustrador
    ? { href: `/ilustradores/${nota.ilustrador.id}`, nombre: nota.ilustrador.nombre }
    : nota.banda
      ? { href: `/bandas/${nota.banda.id}`, nombre: nota.banda.nombre }
      : null;
  const cantidadPaginas = nota.paginasUrls.length;

  return (
    <article className="flex flex-col gap-8">
      <header className="flex min-w-0 flex-col items-start gap-5">
        <p className={estiloEtiqueta}>Nota</p>
        <h1 className="font-titulo text-5xl uppercase leading-[0.9] break-words sm:text-7xl">
          {nota.titulo}
        </h1>
        {duenio && (
          <p className="text-lg font-bold uppercase tracking-wide break-words">
            <Link
              href={duenio.href}
              className="inline-flex min-h-11 items-center gap-2 text-acento-texto underline-offset-4 hover:underline"
            >
              {duenio.nombre}
              <span aria-hidden="true">→</span>
            </Link>
          </p>
        )}
        <ul className="flex flex-wrap gap-2" aria-label="Datos de la nota">
          <li className={estiloChip}>{fechaLarga(nota.fecha)}</li>
          {nota.autor && <li className={estiloChip}>Por {nota.autor}</li>}
        </ul>
      </header>

      {nota.texto && <TextoNota texto={nota.texto} />}

      {cantidadPaginas > 0 && (
        <section aria-label="Páginas de la nota" className="flex flex-col gap-3">
          <p className="text-sm text-apagado">Tocá una página para ampliarla y leer la letra chica.</p>
          <ol className="flex flex-col gap-8">
            {nota.paginasUrls.map((url, indice) => (
              <li key={url} className="flex flex-col gap-2">
                {cantidadPaginas > 1 && (
                  <p className="text-xs uppercase tracking-[0.2em] text-apagado">
                    Página {indice + 1} de {cantidadPaginas}
                  </p>
                )}
                <div className="resplandor-rojo w-full max-w-3xl">
                  <ImagenAmpliable
                    url={url}
                    descripcion={`${nota.titulo}, página ${indice + 1} de ${cantidadPaginas}`}
                    forma="completa"
                    sizes="(min-width: 1024px) 768px, 95vw"
                    precargar={indice === 0}
                  />
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}

export default function PaginaNota(props: PageProps<"/notas/[id]">) {
  return (
    <div className="flex flex-col gap-8">
      <Suspense fallback={<p className="text-apagado">Cargando…</p>}>
        <ContenidoNota {...props} />
      </Suspense>
    </div>
  );
}
