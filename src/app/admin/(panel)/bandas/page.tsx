import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { exigirAdmin } from "@/lib/auth";
import { avisoNotasAlBorrar } from "@/lib/aviso-notas";
import { db } from "@/lib/db";
import { compararNombres } from "@/lib/nombres-bandas";
import { borrarBanda } from "./acciones";

async function PanelBandas() {
  await exigirAdmin();
  const bandas = (
    await db.banda.findMany({ include: { _count: { select: { notas: true } } } })
  ).sort((a, b) => compararNombres(a.nombre, b.nombre));

  return (
    <>
      <Link
        href="/admin/bandas/nueva"
        className="inline-flex min-h-11 items-center self-start rounded bg-acento px-4 font-medium text-fondo"
      >
        Agregar banda
      </Link>

      {bandas.length === 0 ? (
        <p className="text-texto/70">Todavía no hay bandas. Agregá la primera.</p>
      ) : (
        <ul className="flex flex-col gap-6">
          {bandas.map((banda) => (
            <li key={banda.id} className="flex gap-4">
              <Image
                src={banda.imagenUrl}
                alt={`Imagen de ${banda.nombre}`}
                width={80}
                height={80}
                className="h-20 w-20 shrink-0 rounded bg-black object-contain"
              />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="font-medium">{banda.nombre}</p>
                <p className="text-sm text-texto/70">
                  {banda.genero} · {banda.pais}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/bandas/${banda.id}/editar`}
                    className="inline-flex min-h-11 items-center px-2 underline"
                  >
                    Editar
                  </Link>
                  <BotonBorrar
                    id={banda.id}
                    accion={borrarBanda}
                    textoBoton="Borrar"
                    mensajeConfirmacion={`¿Borrar la banda «${banda.nombre}»? Se borran sus datos y su imagen de la web.${avisoNotasAlBorrar(banda._count.notas)} No se puede deshacer.`}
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

export default function PaginaBandasAdmin() {
  return (
    <main className="flex flex-col gap-8 py-2">
      <h1 className="text-2xl font-bold">Bandas</h1>
      <Suspense>
        <PanelBandas />
      </Suspense>
    </main>
  );
}
