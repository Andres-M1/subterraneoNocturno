import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioNota } from "@/components/admin/formulario-nota";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fechaIso, hoyEnArgentina } from "@/lib/fechas";
import { esquemaIdNumero } from "@/lib/validaciones";
import { editarNota } from "../../acciones";

async function ContenidoEditarNota({ params }: PageProps<"/admin/notas/[id]/editar">) {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse((await params).id);
  if (!id.success) notFound();

  const [nota, ilustradores, bandas] = await Promise.all([
    db.nota.findUnique({ where: { id: id.data } }),
    db.ilustrador.findMany({ select: { id: true, nombre: true } }),
    db.banda.findMany({ select: { id: true, nombre: true } }),
  ]);
  if (!nota) notFound();

  return (
    <>
      <EncabezadoPanel titulo={`Editar «${nota.titulo}»`} volver={{ href: "/admin/notas", texto: "Volver a notas" }} />
      <TarjetaFormulario>
        <FormularioNota
          accion={editarNota}
          textoBoton="Guardar cambios"
          ilustradores={ilustradores}
          bandas={bandas}
          fechaHoy={hoyEnArgentina()}
          valoresIniciales={{
            id: nota.id,
            titulo: nota.titulo,
            fecha: fechaIso(nota.fecha),
            autor: nota.autor,
            texto: nota.texto,
            paginasUrls: nota.paginasUrls,
            tipoDuenio: nota.ilustradorId ? "ilustrador" : nota.bandaId ? "banda" : null,
            idDuenio: nota.ilustradorId ?? nota.bandaId,
          }}
        />
      </TarjetaFormulario>
    </>
  );
}

export default function PaginaEditarNota(props: PageProps<"/admin/notas/[id]/editar">) {
  return (
    <main className="flex flex-col gap-8">
      <Suspense>
        <ContenidoEditarNota {...props} />
      </Suspense>
    </main>
  );
}
