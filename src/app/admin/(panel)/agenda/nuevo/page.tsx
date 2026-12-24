import Link from "next/link";
import { Suspense } from "react";
import { FormularioRecital } from "@/components/admin/formulario-recital";
import { exigirAdmin } from "@/lib/auth";
import { crearRecital } from "../acciones";

async function ContenidoNuevoRecital() {
  await exigirAdmin();
  return <FormularioRecital accion={crearRecital} textoBoton="Agregar recital" />;
}

export default function PaginaNuevoRecital() {
  return (
    <main className="flex flex-col gap-8 py-2">
      <Link href="/admin/agenda" className="inline-flex min-h-11 items-center self-start underline">
        Volver a la agenda
      </Link>
      <h1 className="text-2xl font-bold">Agregar recital</h1>
      <Suspense>
        <ContenidoNuevoRecital />
      </Suspense>
    </main>
  );
}
