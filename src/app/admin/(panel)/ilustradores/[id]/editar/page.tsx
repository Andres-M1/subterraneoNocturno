import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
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
      <EncabezadoPanel titulo={`Editar ${ilustrador.nombre}`} volver={{ href: "/admin/ilustradores", texto: "Volver a ilustradores" }} />
      <TarjetaFormulario>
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
      </TarjetaFormulario>
    </>
  );
}

export default function PaginaEditarIlustrador(
  props: PageProps<"/admin/ilustradores/[id]/editar">,
) {
  return (
    <main className="flex flex-col gap-8">
      <Suspense>
        <ContenidoEditarIlustrador {...props} />
      </Suspense>
    </main>
  );
}
