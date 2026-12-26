import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioBanda } from "@/components/admin/formulario-banda";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { crearBanda } from "../acciones";

async function ContenidoNuevaBanda() {
  await exigirAdmin();
  const bandasExistentes = await db.banda.findMany({ select: { id: true, nombre: true } });
  return (
    <FormularioBanda
      accion={crearBanda}
      textoBoton="Agregar banda"
      bandasExistentes={bandasExistentes}
    />
  );
}

export default function PaginaNuevaBanda() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Agregar banda" volver={{ href: "/admin/bandas", texto: "Volver a bandas" }} />
      <TarjetaFormulario>
        <Suspense>
          <ContenidoNuevaBanda />
        </Suspense>
      </TarjetaFormulario>
    </main>
  );
}
