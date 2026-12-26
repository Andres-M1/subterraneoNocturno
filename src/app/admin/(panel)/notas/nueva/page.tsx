import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioNota } from "@/components/admin/formulario-nota";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { hoyEnArgentina } from "@/lib/fechas";
import { crearNota } from "../acciones";

async function ContenidoNuevaNota() {
  await exigirAdmin();
  const [ilustradores, bandas] = await Promise.all([
    db.ilustrador.findMany({ select: { id: true, nombre: true } }),
    db.banda.findMany({ select: { id: true, nombre: true } }),
  ]);
  return (
    <FormularioNota
      accion={crearNota}
      textoBoton="Agregar nota"
      ilustradores={ilustradores}
      bandas={bandas}
      fechaHoy={hoyEnArgentina()}
    />
  );
}

export default function PaginaNuevaNota() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Agregar nota" volver={{ href: "/admin/notas", texto: "Volver a notas" }} />
      <TarjetaFormulario>
        <Suspense>
          <ContenidoNuevaNota />
        </Suspense>
      </TarjetaFormulario>
    </main>
  );
}
