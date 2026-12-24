import Link from "next/link";
import { Suspense } from "react";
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
    <main className="flex flex-col gap-8 py-2">
      <Link href="/admin/bandas" className="inline-flex min-h-11 items-center self-start underline">
        Volver a bandas
      </Link>
      <h1 className="text-2xl font-bold">Agregar banda</h1>
      <Suspense>
        <ContenidoNuevaBanda />
      </Suspense>
    </main>
  );
}
