import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioNumero } from "@/components/admin/formulario-numero";
import { exigirAdmin } from "@/lib/auth";
import { crearNumero } from "@/app/admin/acciones";

async function ContenidoNuevoNumero() {
  await exigirAdmin();
  return <FormularioNumero accion={crearNumero} textoBoton="Agregar número" />;
}

export default function PaginaNuevoNumero() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Agregar número" volver={{ href: "/admin/numeros", texto: "Volver a números" }} />
      <TarjetaFormulario>
        <Suspense>
          <ContenidoNuevoNumero />
        </Suspense>
      </TarjetaFormulario>
    </main>
  );
}
