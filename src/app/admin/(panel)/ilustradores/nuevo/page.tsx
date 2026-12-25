import Link from "next/link";
import { Suspense } from "react";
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
    <main className="flex flex-col gap-8 py-2">
      <Link
        href="/admin/ilustradores"
        className="inline-flex min-h-11 items-center self-start underline"
      >
        Volver a ilustradores
      </Link>
      <h1 className="text-2xl font-bold">Agregar ilustrador</h1>
      <Suspense>
        <ContenidoNuevoIlustrador />
      </Suspense>
    </main>
  );
}
