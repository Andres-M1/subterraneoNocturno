import Link from "next/link";
import { Suspense } from "react";
import { FormularioResena } from "@/components/admin/formulario-resena";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { anioMaximoDisco } from "@/lib/validaciones";
import { crearResena } from "../acciones";

async function ContenidoNuevaResena() {
  await exigirAdmin();
  const bandas = await db.banda.findMany({ select: { nombre: true, pais: true } });
  return (
    <FormularioResena
      accion={crearResena}
      textoBoton="Agregar reseña"
      bandasExistentes={bandas}
      anioMaximo={anioMaximoDisco()}
    />
  );
}

export default function PaginaNuevaResena() {
  return (
    <main className="flex flex-col gap-8 py-2">
      <Link href="/admin/resenas" className="inline-flex min-h-11 items-center self-start underline">
        Volver a reseñas
      </Link>
      <h1 className="text-2xl font-bold">Agregar reseña</h1>
      <Suspense>
        <ContenidoNuevaResena />
      </Suspense>
    </main>
  );
}
