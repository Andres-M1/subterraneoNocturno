import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FormularioNumero } from "@/components/admin/formulario-numero";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { esquemaIdNumero } from "@/lib/validaciones";
import { editarNumero } from "../../acciones";

async function ContenidoEditarNumero({ params }: PageProps<"/admin/[id]/editar">) {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse((await params).id);
  if (!id.success) notFound();

  const numero = await db.numero.findUnique({ where: { id: id.data } });
  if (!numero) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold">
        Editar número {numero.numero}
      </h1>
      <div className="flex items-center gap-4">
        <Image
          src={numero.portadaUrl}
          alt={`Portada actual del número ${numero.numero}`}
          width={120}
          height={168}
          className="h-42 w-30 rounded object-cover"
        />
        <a href={numero.pdfUrl} target="_blank" rel="noopener noreferrer" className="underline">
          Ver PDF actual
        </a>
      </div>
      <FormularioNumero
        accion={editarNumero}
        textoBoton="Guardar cambios"
        valoresIniciales={{
          id: numero.id,
          titulo: numero.titulo,
          numero: numero.numero,
          fecha: numero.fecha.toISOString().slice(0, 10),
          descripcion: numero.descripcion,
          pdfUrl: numero.pdfUrl,
          portadaUrl: numero.portadaUrl,
          linkDescarga: numero.linkDescarga,
        }}
      />
    </>
  );
}

export default function PaginaEditarNumero(props: PageProps<"/admin/[id]/editar">) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-8">
      <Link href="/admin" className="inline-flex min-h-11 items-center self-start underline">
        Volver al panel
      </Link>
      <Suspense>
        <ContenidoEditarNumero {...props} />
      </Suspense>
    </main>
  );
}
