import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LectorPdf } from "@/components/lector/lector-pdf";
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

// Ocupa también la zona de la muesca y la barra inferior del iPhone:
// el lector en pantalla completa deja margen con env(safe-area-inset-*).
export const viewport: Viewport = { viewportFit: "cover" };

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

  // Con link de Drive se abre ese archivo; si no, se baja el PDF del Blob.
  const descarga = numero.linkDescarga
    ? { href: numero.linkDescarga, externo: true }
    : { href: `${numero.pdfUrl}?download=1`, externo: false };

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
        <a
          href={descarga.href}
          {...(descarga.externo
            ? { target: "_blank", rel: "noopener noreferrer" }
            : { download: "" })}
          className="inline-flex min-h-11 items-center rounded bg-texto px-5 font-medium text-fondo"
        >
          Descargar
        </a>
      </header>

      <LectorPdf
        pdfUrl={numero.pdfUrl}
        tamanoPdf={numero.tamanoPdf}
        titulo={numero.titulo}
      />
    </article>
  );
}

export default function PaginaDetalleNumero(props: PageProps<"/numeros/[id]">) {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 overflow-x-clip py-8 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]">
      <Link href="/numeros" className="inline-flex min-h-11 items-center self-start underline">
        Ver todos los números
      </Link>
      <Suspense fallback={<p>Cargando…</p>}>
        <ContenidoNumero {...props} />
      </Suspense>
    </main>
  );
}
