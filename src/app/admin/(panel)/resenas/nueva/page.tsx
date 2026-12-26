import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioResena } from "@/components/admin/formulario-resena";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { anioMaximoDisco } from "@/lib/validaciones";
import { crearResena } from "../acciones";

async function ContenidoNuevaResena() {
  await exigirAdmin();
  const bandas = await db.banda.findMany({ select: { nombre: true, pais: true } });
  return (
    <FormularioResena
      accion={crearResena}
      textoBoton="Agregar reseña"
      bandasExistentes={bandas}
      anioMaximo={anioMaximoDisco()}
    />
  );
}

export default function PaginaNuevaResena() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Agregar reseña" volver={{ href: "/admin/resenas", texto: "Volver a reseñas" }} />
      <TarjetaFormulario>
        <Suspense>
          <ContenidoNuevaResena />
        </Suspense>
      </TarjetaFormulario>
    </main>
  );
}
