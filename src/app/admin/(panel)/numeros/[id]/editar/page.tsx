import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioNumero } from "@/components/admin/formulario-numero";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { esquemaIdNumero } from "@/lib/validaciones";
import { editarNumero } from "@/app/admin/acciones";

async function ContenidoEditarNumero({ params }: PageProps<"/admin/numeros/[id]/editar">) {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse((await params).id);
  if (!id.success) notFound();

  const numero = await db.numero.findUnique({ where: { id: id.data } });
  if (!numero) notFound();

  return (
    <>
      <EncabezadoPanel titulo={`Editar número ${numero.numero}`} volver={{ href: "/admin/numeros", texto: "Volver a números" }} />
      <TarjetaFormulario>
        <FormularioNumero
          accion={editarNumero}
          textoBoton="Guardar cambios"
          valoresIniciales={{
            id: numero.id,
            titulo: numero.titulo,
            numero: numero.numero,
            fecha: numero.fecha.toISOString().slice(0, 10),
            descripcion: numero.descripcion,
            portadaUrl: numero.portadaUrl,
            linkCarpetaDrive: numero.linkCarpetaDrive,
            linkFlipbook: numero.linkFlipbook,
          }}
        />
      </TarjetaFormulario>
    </>
  );
}

export default function PaginaEditarNumero(props: PageProps<"/admin/numeros/[id]/editar">) {
  return (
    <main className="flex flex-col gap-8">
      <Suspense>
        <ContenidoEditarNumero {...props} />
      </Suspense>
    </main>
  );
}
