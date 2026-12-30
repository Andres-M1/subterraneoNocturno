import Image from "next/image";
import { Suspense } from "react";
import { BotonLink } from "@/components/admin/boton";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { estiloAviso } from "@/components/admin/estilos-panel";
import {
  EncabezadoPanel,
  estiloMiniaturaFila,
  FilaLista,
  ListaPanel,
  ListaVacia,
} from "@/components/admin/piezas-panel";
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

  if (ordenadas.length === 0) {
    return <ListaVacia texto="Todavía no hay notas." href="/admin/notas/nueva" textoBoton="Agregar la primera" />;
  }

  return (
    <>
      {sinDuenio.length > 0 && (
        <p className={estiloAviso}>
          {sinDuenio.length === 1
            ? "Hay 1 nota sin dueño"
            : `Hay ${sinDuenio.length} notas sin dueño`}{" "}
          (se borró su ilustrador o su banda). Se siguen viendo en la web; tocá «Editar» para
          asignarles uno.
        </p>
      )}

      <ListaPanel>
        {ordenadas.map((nota) => {
          const duenio = nota.ilustrador
            ? `Ilustrador: ${nota.ilustrador.nombre}`
            : nota.banda
              ? `Banda: ${nota.banda.nombre}`
              : null;
          const cantidadPaginas = nota.paginasUrls.length;
          return (
            <FilaLista
              key={nota.id}
              miniatura={
                nota.paginasUrls[0] ? (
                  <Image src={nota.paginasUrls[0]} alt="" width={80} height={80} className={estiloMiniaturaFila} />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-20 w-20 items-center justify-center rounded-sm border border-linea-fuerte text-xs text-apagado"
                  >
                    Texto
                  </div>
                )
              }
              titulo={nota.titulo}
              acciones={
                <>
                  <BotonLink href={`/admin/notas/${nota.id}/editar`} aria-label={`Editar ${nota.titulo}`}>
                    Editar
                  </BotonLink>
                  <BotonLink href={`/notas/${nota.id}`}>Ver en la web</BotonLink>
                </>
              }
              borrar={
                <BotonBorrar
                  id={nota.id}
                  accion={borrarNota}
                  textoBoton="Borrar"
                  mensajeConfirmacion={`¿Borrar la nota «${nota.titulo}»? Se borran su texto y sus páginas de la web. No se puede deshacer.`}
                />
              }
            >
              <p>
                {fechaLarga(nota.fecha)}
                {cantidadPaginas > 0 &&
                  ` · ${cantidadPaginas} ${cantidadPaginas === 1 ? "página" : "páginas"}`}
              </p>
              {duenio ? (
                <p>{duenio}</p>
              ) : (
                <p className="font-semibold text-aviso-fuerte">
                  Sin dueño: editala para asignarle un ilustrador o una banda.
                </p>
              )}
            </FilaLista>
          );
        })}
      </ListaPanel>
    </>
  );
}

export default function PaginaNotasAdmin() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Notas" accion={{ href: "/admin/notas/nueva", texto: "Agregar nota" }} />
      <Suspense>
        <PanelNotas />
      </Suspense>
    </main>
  );
}
