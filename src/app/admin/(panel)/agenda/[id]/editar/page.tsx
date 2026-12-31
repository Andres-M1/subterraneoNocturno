import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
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
      <EncabezadoPanel titulo={`Editar recital`} volver={{ href: "/admin/agenda", texto: "Volver a la agenda" }} />
      <TarjetaFormulario>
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
            aliasTransferencia: recital.aliasTransferencia,
            titularTransferencia: recital.titularTransferencia,
            contactoComprobante: recital.contactoComprobante,
          }}
        />
      </TarjetaFormulario>
    </>
  );
}

export default function PaginaEditarRecital(props: PageProps<"/admin/agenda/[id]/editar">) {
  return (
    <main className="flex flex-col gap-8">
      <Suspense>
        <ContenidoEditarRecital {...props} />
      </Suspense>
    </main>
  );
}
