import Link from "next/link";
import { Suspense } from "react";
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
    <main className="flex flex-col gap-8 py-2">
      <Link href="/admin/notas" className="inline-flex min-h-11 items-center self-start underline">
        Volver a notas
      </Link>
      <h1 className="text-2xl font-bold">Agregar nota</h1>
      <Suspense>
        <ContenidoNuevaNota />
      </Suspense>
    </main>
  );
}
