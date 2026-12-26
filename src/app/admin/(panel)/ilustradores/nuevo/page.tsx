import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioIlustrador } from "@/components/admin/formulario-ilustrador";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { crearIlustrador } from "../acciones";

async function ContenidoNuevoIlustrador() {
  await exigirAdmin();
  const ilustradoresExistentes = await db.ilustrador.findMany({
    select: { id: true, nombre: true },
  });
  return (
    <FormularioIlustrador
      accion={crearIlustrador}
      textoBoton="Agregar ilustrador"
      ilustradoresExistentes={ilustradoresExistentes}
    />
  );
}

export default function PaginaNuevoIlustrador() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Agregar ilustrador" volver={{ href: "/admin/ilustradores", texto: "Volver a ilustradores" }} />
      <TarjetaFormulario>
        <Suspense>
          <ContenidoNuevoIlustrador />
        </Suspense>
      </TarjetaFormulario>
    </main>
  );
}
