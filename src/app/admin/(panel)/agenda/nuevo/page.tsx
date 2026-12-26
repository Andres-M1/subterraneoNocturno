import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioRecital } from "@/components/admin/formulario-recital";
import { exigirAdmin } from "@/lib/auth";
import { crearRecital } from "../acciones";

async function ContenidoNuevoRecital() {
  await exigirAdmin();
  return <FormularioRecital accion={crearRecital} textoBoton="Agregar recital" />;
}

export default function PaginaNuevoRecital() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Agregar recital" volver={{ href: "/admin/agenda", texto: "Volver a la agenda" }} />
      <TarjetaFormulario>
        <Suspense>
          <ContenidoNuevoRecital />
        </Suspense>
      </TarjetaFormulario>
    </main>
  );
}
