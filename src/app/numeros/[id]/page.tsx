import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { obtenerNumeroPublico } from "@/lib/numeros";
import { esquemaIdNumero } from "@/lib/validaciones";

// La fecha se guarda como medianoche UTC: se formatea en UTC para que
// no se corra al día anterior en la hora de Argentina.
const formatoFecha = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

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
    <article className="flex flex-col gap-10">
      <header className="flex flex-col items-center gap-6 text-center">
        <Image
          src={numero.portadaUrl}
          alt={`Portada del número ${numero.numero}`}
          width={480}
          height={672}
          preload
          sizes="(min-width: 768px) 480px, 80vw"
          className="h-auto w-4/5 max-w-120 rounded"
        />
        <div className="flex flex-col gap-2">
          <p className="text-sm text-texto/70">
            Número {numero.numero} · {formatoFecha.format(numero.fecha)}
          </p>
          <h1 className="text-3xl font-bold">{numero.titulo}</h1>
        </div>
        {numero.descripcion && (
          <p className="max-w-prose whitespace-pre-line">{numero.descripcion}</p>
        )}
        {/* Cada botón aparece solo si el número tiene ese link. */}
        <div className="flex flex-wrap justify-center gap-3">
          {numero.linkFlipbook && (
            <a
              href={numero.linkFlipbook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded bg-texto px-5 font-medium text-fondo"
            >
              Leer online
            </a>
          )}
          {numero.linkCarpetaDrive && (
            <a
              href={numero.linkCarpetaDrive}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded border border-texto px-5 font-medium"
            >
              Ver o descargar PDF
            </a>
          )}
        </div>
      </header>
    </article>
  );
}

export default function PaginaDetalleNumero(props: PageProps<"/numeros/[id]">) {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
      <Link href="/numeros" className="inline-flex min-h-11 items-center self-start underline">
        Ver todos los números
      </Link>
      <Suspense fallback={<p>Cargando…</p>}>
        <ContenidoNumero {...props} />
      </Suspense>
    </main>
  );
}
