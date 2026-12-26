import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioResena } from "@/components/admin/formulario-resena";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { anioMaximoDisco, esquemaIdNumero } from "@/lib/validaciones";
import { editarResena } from "../../acciones";

async function ContenidoEditarResena({ params }: PageProps<"/admin/resenas/[id]/editar">) {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse((await params).id);
  if (!id.success) notFound();

  const [resena, bandas] = await Promise.all([
    db.resena.findUnique({ where: { id: id.data } }),
    db.banda.findMany({ select: { nombre: true, pais: true } }),
  ]);
  if (!resena) notFound();

  return (
    <>
      <EncabezadoPanel titulo={`Editar ${resena.disco} (${resena.banda})`} volver={{ href: "/admin/resenas", texto: "Volver a reseñas" }} />
      <TarjetaFormulario>
        <FormularioResena
          accion={editarResena}
          textoBoton="Guardar cambios"
          bandasExistentes={bandas}
          anioMaximo={anioMaximoDisco()}
          valoresIniciales={{
            id: resena.id,
            banda: resena.banda,
            disco: resena.disco,
            anio: resena.anio,
            pais: resena.pais,
            imagenUrl: resena.imagenUrl,
          }}
        />
      </TarjetaFormulario>
    </>
  );
}

export default function PaginaEditarResena(props: PageProps<"/admin/resenas/[id]/editar">) {
  return (
    <main className="flex flex-col gap-8">
      <Suspense>
        <ContenidoEditarResena {...props} />
      </Suspense>
    </main>
  );
}
