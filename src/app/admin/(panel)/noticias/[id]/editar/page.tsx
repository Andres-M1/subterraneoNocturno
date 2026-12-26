import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioNoticia } from "@/components/admin/formulario-noticia";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fechaIso, hoyEnArgentina } from "@/lib/fechas";
import { esquemaIdNumero } from "@/lib/validaciones";
import { editarNoticia } from "../../acciones";

async function ContenidoEditarNoticia({ params }: PageProps<"/admin/noticias/[id]/editar">) {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse((await params).id);
  if (!id.success) notFound();

  const noticia = await db.noticia.findUnique({ where: { id: id.data } });
  if (!noticia) notFound();

  return (
    <>
      <EncabezadoPanel titulo={`Editar ${noticia.titulo}`} volver={{ href: "/admin/noticias", texto: "Volver a noticias" }} />
      <TarjetaFormulario>
        <FormularioNoticia
          accion={editarNoticia}
          textoBoton="Guardar cambios"
          fechaPorDefecto={hoyEnArgentina()}
          valoresIniciales={{
            id: noticia.id,
            titulo: noticia.titulo,
            fecha: fechaIso(noticia.fecha),
            texto: noticia.texto ?? "",
            link: noticia.link ?? "",
            imagenUrl: noticia.imagenUrl,
            destacada: noticia.destacada,
          }}
        />
      </TarjetaFormulario>
    </>
  );
}

export default function PaginaEditarNoticia(props: PageProps<"/admin/noticias/[id]/editar">) {
  return (
    <main className="flex flex-col gap-8">
      <Suspense>
        <ContenidoEditarNoticia {...props} />
      </Suspense>
    </main>
  );
}
