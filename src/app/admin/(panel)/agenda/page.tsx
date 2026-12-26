import Image from "next/image";
import { Suspense } from "react";
import { BotonLink } from "@/components/admin/boton";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import {
  EncabezadoPanel,
  FilaLista,
  ListaPanel,
  ListaVacia,
  SubtituloPanel,
} from "@/components/admin/piezas-panel";
import { separarRecitales } from "@/lib/agenda";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fechaLarga } from "@/lib/fechas";
import { borrarRecital } from "./acciones";

type Recital = Awaited<ReturnType<typeof db.recital.findMany>>[number];

function ListaRecitales({ recitales }: { recitales: Recital[] }) {
  return (
    <ListaPanel>
      {recitales.map((recital) => (
        <FilaLista
          key={recital.id}
          miniatura={
            <Image
              src={recital.flyerUrl}
              alt=""
              width={80}
              height={100}
              className="h-25 w-20 rounded-sm bg-black object-cover"
            />
          }
          titulo={recital.titulo}
          acciones={
            <BotonLink href={`/admin/agenda/${recital.id}/editar`} aria-label={`Editar ${recital.titulo}`}>
              Editar
            </BotonLink>
          }
          borrar={
            <BotonBorrar
              id={recital.id}
              accion={borrarRecital}
              textoBoton="Borrar"
              mensajeConfirmacion={`¿Borrar el recital «${recital.titulo}»? Se borran sus datos y su flyer de la web. No se puede deshacer.`}
            />
          }
        >
          <p>
            {fechaLarga(recital.fecha)}
            {recital.hora && ` · ${recital.hora} h`}
          </p>
          <p>
            {recital.lugar}, {recital.ciudad}
          </p>
        </FilaLista>
      ))}
    </ListaPanel>
  );
}

async function PanelAgenda() {
  await exigirAdmin();
  const recitales = await db.recital.findMany({ orderBy: [{ fecha: "asc" }, { hora: "asc" }] });
  const { proximos, anteriores } = separarRecitales(recitales);

  if (recitales.length === 0) {
    return (
      <ListaVacia texto="Todavía no hay recitales." href="/admin/agenda/nuevo" textoBoton="Agregar el primero" />
    );
  }

  return (
    <>
      <section className="flex flex-col gap-4">
        <SubtituloPanel>Próximos</SubtituloPanel>
        {proximos.length > 0 ? (
          <ListaRecitales recitales={proximos} />
        ) : (
          <p className="text-apagado">No hay recitales próximos.</p>
        )}
      </section>

      {anteriores.length > 0 && (
        <section className="flex flex-col gap-4">
          <SubtituloPanel>Anteriores</SubtituloPanel>
          <p className="text-sm text-apagado">Pasan acá solos al día siguiente del recital.</p>
          <ListaRecitales recitales={anteriores} />
        </section>
      )}
    </>
  );
}

export default function PaginaAgendaAdmin() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Agenda" accion={{ href: "/admin/agenda/nuevo", texto: "Agregar recital" }} />
      <Suspense>
        <PanelAgenda />
      </Suspense>
    </main>
  );
}
