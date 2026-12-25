import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { exigirAdmin } from "@/lib/auth";
import { avisoNotasAlBorrar } from "@/lib/aviso-notas";
import { db } from "@/lib/db";
import { compararNombres } from "@/lib/nombres-bandas";
import { borrarIlustrador } from "./acciones";

async function PanelIlustradores() {
  await exigirAdmin();
  const ilustradores = (
    await db.ilustrador.findMany({ include: { _count: { select: { notas: true } } } })
  ).sort((a, b) => compararNombres(a.nombre, b.nombre));

  return (
    <>
      <Link
        href="/admin/ilustradores/nuevo"
        className="inline-flex min-h-11 items-center self-start rounded bg-acento px-4 font-medium text-fondo"
      >
        Agregar ilustrador
      </Link>

      {ilustradores.length === 0 ? (
        <p className="text-texto/70">Todavía no hay ilustradores. Agregá el primero.</p>
      ) : (
        <ul className="flex flex-col gap-6">
          {ilustradores.map((ilustrador) => (
            <li key={ilustrador.id} className="flex gap-4">
              <Image
                src={ilustrador.imagenUrl}
                alt={`Imagen de ${ilustrador.nombre}`}
                width={80}
                height={80}
                className="h-20 w-20 shrink-0 rounded bg-black object-contain"
              />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="font-medium">{ilustrador.nombre}</p>
                <p className="text-sm text-texto/70">
                  {ilustrador.pais}
                  {ilustrador._count.notas > 0 &&
                    ` · ${ilustrador._count.notas} ${ilustrador._count.notas === 1 ? "nota" : "notas"}`}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/ilustradores/${ilustrador.id}/editar`}
                    className="inline-flex min-h-11 items-center px-2 underline"
                  >
                    Editar
                  </Link>
                  <BotonBorrar
                    id={ilustrador.id}
                    accion={borrarIlustrador}
                    textoBoton="Borrar"
                    mensajeConfirmacion={`¿Borrar a «${ilustrador.nombre}»? Se borran sus datos y su imagen de la web.${avisoNotasAlBorrar(ilustrador._count.notas)} No se puede deshacer.`}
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

export default function PaginaIlustradoresAdmin() {
  return (
    <main className="flex flex-col gap-8 py-2">
      <h1 className="text-2xl font-bold">Ilustradores</h1>
      <Suspense>
        <PanelIlustradores />
      </Suspense>
    </main>
  );
}
