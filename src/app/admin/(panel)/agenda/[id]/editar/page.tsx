import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FormularioRecital } from "@/components/admin/formulario-recital";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fechaIso } from "@/lib/fechas";
import { esquemaIdNumero } from "@/lib/validaciones";
import { editarRecital } from "../../acciones";

async function ContenidoEditarRecital({ params }: PageProps<"/admin/agenda/[id]/editar">) {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse((await params).id);
  if (!id.success) notFound();

  const recital = await db.recital.findUnique({ where: { id: id.data } });
  if (!recital) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold">Editar recital</h1>
      <Image
        src={recital.flyerUrl}
        alt={`Flyer actual de ${recital.titulo}`}
        width={120}
        height={150}
        className="h-auto w-30 rounded"
      />
      <FormularioRecital
        accion={editarRecital}
        textoBoton="Guardar cambios"
        valoresIniciales={{
          id: recital.id,
          titulo: recital.titulo,
          fecha: fechaIso(recital.fecha),
          hora: recital.hora,
          lugar: recital.lugar,
          ciudad: recital.ciudad,
          flyerUrl: recital.flyerUrl,
          linkEntradas: recital.linkEntradas,
        }}
      />
    </>
  );
}

export default function PaginaEditarRecital(props: PageProps<"/admin/agenda/[id]/editar">) {
  return (
    <main className="flex flex-col gap-8 py-2">
      <Link href="/admin/agenda" className="inline-flex min-h-11 items-center self-start underline">
        Volver a la agenda
      </Link>
      <Suspense>
        <ContenidoEditarRecital {...props} />
      </Suspense>
    </main>
  );
}
