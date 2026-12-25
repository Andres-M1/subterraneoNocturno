import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { separarRecitales } from "@/lib/agenda";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fechaLarga } from "@/lib/fechas";
import { borrarRecital } from "./acciones";

type Recital = Awaited<ReturnType<typeof db.recital.findMany>>[number];

function ListaRecitales({ recitales }: { recitales: Recital[] }) {
  return (
    <ul className="flex flex-col gap-6">
      {recitales.map((recital) => (
        <li key={recital.id} className="flex gap-4">
          <Image
            src={recital.flyerUrl}
            alt={`Flyer de ${recital.titulo}`}
            width={80}
            height={100}
            className="h-25 w-20 shrink-0 rounded object-cover"
          />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-medium">{recital.titulo}</p>
            <p className="text-sm text-texto/70">
              {fechaLarga(recital.fecha)}
              {recital.hora && ` · ${recital.hora} h`} · {recital.lugar}, {recital.ciudad}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/admin/agenda/${recital.id}/editar`}
                className="inline-flex min-h-11 items-center px-2 underline"
              >
                Editar
              </Link>
              <BotonBorrar
                id={recital.id}
                accion={borrarRecital}
                textoBoton="Borrar"
                mensajeConfirmacion={`¿Borrar el recital «${recital.titulo}»? Se borran sus datos y su flyer de la web. No se puede deshacer.`}
              />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

async function PanelAgenda() {
  await exigirAdmin();
  const recitales = await db.recital.findMany({ orderBy: [{ fecha: "asc" }, { hora: "asc" }] });
  const { proximos, anteriores } = separarRecitales(recitales);

  return (
    <>
      <Link
        href="/admin/agenda/nuevo"
        className="inline-flex min-h-11 items-center self-start rounded bg-acento px-4 font-medium text-fondo"
      >
        Agregar recital
      </Link>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Próximos</h2>
        {proximos.length > 0 ? (
          <ListaRecitales recitales={proximos} />
        ) : (
          <p className="text-texto/70">No hay recitales próximos.</p>
        )}
      </section>

      {anteriores.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">Anteriores</h2>
          <p className="text-sm text-texto/70">
            Pasan acá solos al día siguiente del recital.
          </p>
          <ListaRecitales recitales={anteriores} />
        </section>
      )}
    </>
  );
}

export default function PaginaAgendaAdmin() {
  return (
    <main className="flex flex-col gap-8 py-2">
      <h1 className="text-2xl font-bold">Agenda</h1>
      <Suspense>
        <PanelAgenda />
      </Suspense>
    </main>
  );
}
