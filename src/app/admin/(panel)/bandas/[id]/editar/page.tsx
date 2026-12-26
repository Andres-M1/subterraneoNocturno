import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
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
      <EncabezadoPanel titulo={`Editar ${banda.nombre}`} volver={{ href: "/admin/bandas", texto: "Volver a bandas" }} />
      <TarjetaFormulario>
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
      </TarjetaFormulario>
    </>
  );
}

export default function PaginaEditarBanda(props: PageProps<"/admin/bandas/[id]/editar">) {
  return (
    <main className="flex flex-col gap-8">
      <Suspense>
        <ContenidoEditarBanda {...props} />
      </Suspense>
    </main>
  );
}
