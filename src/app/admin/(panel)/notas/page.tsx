import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fechaLarga } from "@/lib/fechas";
import { borrarNota } from "./acciones";

async function PanelNotas() {
  await exigirAdmin();
  const notas = await db.nota.findMany({
    orderBy: [{ fecha: "desc" }, { creadoEn: "desc" }, { id: "asc" }],
    include: {
      ilustrador: { select: { nombre: true } },
      banda: { select: { nombre: true } },
    },
  });
  // Las que quedaron sin dueño van primero, para reasignarlas.
  const sinDuenio = notas.filter((nota) => !nota.ilustrador && !nota.banda);
  const ordenadas = [...sinDuenio, ...notas.filter((nota) => nota.ilustrador || nota.banda)];

  return (
    <>
      <Link
        href="/admin/notas/nueva"
        className="inline-flex min-h-11 items-center self-start rounded bg-acento px-4 font-medium text-fondo"
      >
        Agregar nota
      </Link>

      {sinDuenio.length > 0 && (
        <p className="rounded border border-amber-400/60 p-3 text-sm text-amber-200">
          {sinDuenio.length === 1
            ? "Hay 1 nota sin dueño"
            : `Hay ${sinDuenio.length} notas sin dueño`}{" "}
          (se borró su ilustrador o su banda). Se siguen viendo en la web; tocá «Editar» para
          asignarles uno.
        </p>
      )}

      {ordenadas.length === 0 ? (
        <p className="text-texto/70">Todavía no hay notas. Agregá la primera.</p>
      ) : (
        <ul className="flex flex-col gap-6">
          {ordenadas.map((nota) => {
            const duenio = nota.ilustrador
              ? `Ilustrador: ${nota.ilustrador.nombre}`
              : nota.banda
                ? `Banda: ${nota.banda.nombre}`
                : null;
            const cantidadPaginas = nota.paginasUrls.length;
            return (
              <li key={nota.id} className="flex gap-4">
                {nota.paginasUrls[0] ? (
                  <Image
                    src={nota.paginasUrls[0]}
                    alt=""
                    width={80}
                    height={80}
                    className="h-20 w-20 shrink-0 rounded bg-black object-contain"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded border border-texto/20 text-xs text-texto/60"
                  >
                    Texto
                  </div>
                )}
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="font-medium break-words">{nota.titulo}</p>
                  <p className="text-sm text-texto/70">
                    {fechaLarga(nota.fecha)}
                    {cantidadPaginas > 0 &&
                      ` · ${cantidadPaginas} ${cantidadPaginas === 1 ? "página" : "páginas"}`}
                  </p>
                  {duenio ? (
                    <p className="text-sm text-texto/70">{duenio}</p>
                  ) : (
                    <p className="text-sm font-medium text-amber-300">
                      Sin dueño: editala para asignarle un ilustrador o una banda.
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/notas/${nota.id}/editar`}
                      className="inline-flex min-h-11 items-center px-2 underline"
                    >
                      Editar
                    </Link>
                    <Link
                      href={`/notas/${nota.id}`}
                      className="inline-flex min-h-11 items-center px-2 underline"
                    >
                      Ver en la web
                    </Link>
                    <BotonBorrar
                      id={nota.id}
                      accion={borrarNota}
                      textoBoton="Borrar"
                      mensajeConfirmacion={`¿Borrar la nota «${nota.titulo}»? Se borran su texto y sus páginas de la web. No se puede deshacer.`}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function PaginaNotasAdmin() {
  return (
    <main className="flex flex-col gap-8 py-2">
      <h1 className="text-2xl font-bold">Notas</h1>
      <Suspense>
        <PanelNotas />
      </Suspense>
    </main>
  );
}
