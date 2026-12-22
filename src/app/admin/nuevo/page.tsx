import Link from "next/link";
import { Suspense } from "react";
import { FormularioNumero } from "@/components/admin/formulario-numero";
import { exigirAdmin } from "@/lib/auth";
import { crearNumero } from "../acciones";

async function ContenidoNuevoNumero() {
  await exigirAdmin();
  return <FormularioNumero accion={crearNumero} textoBoton="Crear número" />;
}

export default function PaginaNuevoNumero() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-8">
      <Link href="/admin" className="inline-flex min-h-11 items-center self-start underline">
        Volver al panel
      </Link>
      <h1 className="text-2xl font-bold">Crear número</h1>
      <Suspense>
        <ContenidoNuevoNumero />
      </Suspense>
    </main>
  );
}
