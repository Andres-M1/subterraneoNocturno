import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FormularioIlustrador } from "@/components/admin/formulario-ilustrador";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { esquemaIdNumero } from "@/lib/validaciones";
import { editarIlustrador } from "../../acciones";

async function ContenidoEditarIlustrador({
  params,
}: PageProps<"/admin/ilustradores/[id]/editar">) {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse((await params).id);
  if (!id.success) notFound();

  const [ilustrador, ilustradoresExistentes] = await Promise.all([
    db.ilustrador.findUnique({ where: { id: id.data } }),
    db.ilustrador.findMany({ select: { id: true, nombre: true } }),
  ]);
  if (!ilustrador) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold">Editar {ilustrador.nombre}</h1>
      <Image
        src={ilustrador.imagenUrl}
        alt={`Imagen actual de ${ilustrador.nombre}`}
        width={120}
        height={120}
        className="h-30 w-30 rounded bg-black object-contain"
      />
      <FormularioIlustrador
        accion={editarIlustrador}
        textoBoton="Guardar cambios"
        ilustradoresExistentes={ilustradoresExistentes}
        valoresIniciales={{
          id: ilustrador.id,
          nombre: ilustrador.nombre,
          imagenUrl: ilustrador.imagenUrl,
          pais: ilustrador.pais,
          descripcion: ilustrador.descripcion,
          linkInstagram: ilustrador.linkInstagram,
          linkSitioWeb: ilustrador.linkSitioWeb,
        }}
      />
    </>
  );
}

export default function PaginaEditarIlustrador(
  props: PageProps<"/admin/ilustradores/[id]/editar">,
) {
  return (
    <main className="flex flex-col gap-8 py-2">
      <Link
        href="/admin/ilustradores"
        className="inline-flex min-h-11 items-center self-start underline"
      >
        Volver a ilustradores
      </Link>
      <Suspense>
        <ContenidoEditarIlustrador {...props} />
      </Suspense>
    </main>
  );
}
