import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FormularioBanda } from "@/components/admin/formulario-banda";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { esquemaIdNumero } from "@/lib/validaciones";
import { editarBanda } from "../../acciones";

async function ContenidoEditarBanda({ params }: PageProps<"/admin/bandas/[id]/editar">) {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse((await params).id);
  if (!id.success) notFound();

  const [banda, bandasExistentes] = await Promise.all([
    db.banda.findUnique({ where: { id: id.data } }),
    db.banda.findMany({ select: { id: true, nombre: true } }),
  ]);
  if (!banda) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold">Editar {banda.nombre}</h1>
      <Image
        src={banda.imagenUrl}
        alt={`Imagen actual de ${banda.nombre}`}
        width={120}
        height={120}
        className="h-30 w-30 rounded bg-black object-contain"
      />
      <FormularioBanda
        accion={editarBanda}
        textoBoton="Guardar cambios"
        bandasExistentes={bandasExistentes}
        valoresIniciales={{
          id: banda.id,
          nombre: banda.nombre,
          imagenUrl: banda.imagenUrl,
          pais: banda.pais,
          genero: banda.genero,
          descripcion: banda.descripcion,
          linkInstagram: banda.linkInstagram,
          linkBandcamp: banda.linkBandcamp,
          linkSpotify: banda.linkSpotify,
          linkYoutube: banda.linkYoutube,
          linkSitioWeb: banda.linkSitioWeb,
        }}
      />
    </>
  );
}

export default function PaginaEditarBanda(props: PageProps<"/admin/bandas/[id]/editar">) {
  return (
    <main className="flex flex-col gap-8 py-2">
      <Link href="/admin/bandas" className="inline-flex min-h-11 items-center self-start underline">
        Volver a bandas
      </Link>
      <Suspense>
        <ContenidoEditarBanda {...props} />
      </Suspense>
    </main>
  );
}
