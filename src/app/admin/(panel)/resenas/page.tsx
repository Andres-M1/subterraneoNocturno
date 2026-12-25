import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { borrarResena } from "./acciones";

async function PanelResenas() {
  await exigirAdmin();
  const resenas = await db.resena.findMany({ orderBy: [{ creadoEn: "desc" }, { id: "asc" }] });

  return (
    <>
      <Link
        href="/admin/resenas/nueva"
        className="inline-flex min-h-11 items-center self-start rounded bg-acento px-4 font-medium text-fondo"
      >
        Agregar reseña
      </Link>

      {resenas.length === 0 ? (
        <p className="text-texto/70">Todavía no hay reseñas. Agregá la primera.</p>
      ) : (
        <ul className="flex flex-col gap-6">
          {resenas.map((resena) => (
            <li key={resena.id} className="flex gap-4">
              <Image
                src={resena.imagenUrl}
                alt={`Portada de ${resena.disco}`}
                width={80}
                height={80}
                className="h-20 w-20 shrink-0 rounded bg-black object-contain"
              />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="font-medium">
                  {resena.banda} · {resena.disco}
                </p>
                <p className="text-sm text-texto/70">
                  {resena.anio} · {resena.pais}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/resenas/${resena.id}/editar`}
                    className="inline-flex min-h-11 items-center px-2 underline"
                  >
                    Editar
                  </Link>
                  <BotonBorrar
                    id={resena.id}
                    accion={borrarResena}
                    textoBoton="Borrar"
                    mensajeConfirmacion={`¿Borrar la reseña de «${resena.disco}» (${resena.banda})? Se borran sus datos y su imagen de la web. No se puede deshacer.`}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function PaginaResenasAdmin() {
  return (
    <main className="flex flex-col gap-8 py-2">
      <h1 className="text-2xl font-bold">Reseñas</h1>
      <Suspense>
        <PanelResenas />
      </Suspense>
    </main>
  );
}
