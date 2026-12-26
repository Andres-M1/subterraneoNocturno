import Image from "next/image";
import { Suspense } from "react";
import { BotonLink } from "@/components/admin/boton";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import {
  EncabezadoPanel,
  estiloMiniaturaFila,
  FilaLista,
  ListaPanel,
  ListaVacia,
} from "@/components/admin/piezas-panel";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { borrarResena } from "./acciones";

async function PanelResenas() {
  await exigirAdmin();
  const resenas = await db.resena.findMany({ orderBy: [{ creadoEn: "desc" }, { id: "asc" }] });

  if (resenas.length === 0) {
    return (
      <ListaVacia texto="Todavía no hay reseñas." href="/admin/resenas/nueva" textoBoton="Agregar la primera" />
    );
  }

  return (
    <ListaPanel>
      {resenas.map((resena) => (
        <FilaLista
          key={resena.id}
          miniatura={
            <Image src={resena.imagenUrl} alt="" width={80} height={80} className={estiloMiniaturaFila} />
          }
          titulo={`${resena.banda} · ${resena.disco}`}
          acciones={
            <BotonLink href={`/admin/resenas/${resena.id}/editar`} aria-label={`Editar la reseña de ${resena.disco}`}>
              Editar
            </BotonLink>
          }
          borrar={
            <BotonBorrar
              id={resena.id}
              accion={borrarResena}
              textoBoton="Borrar"
              mensajeConfirmacion={`¿Borrar la reseña de «${resena.disco}» (${resena.banda})? Se borran sus datos y su imagen de la web. No se puede deshacer.`}
            />
          }
        >
          <p>
            {resena.anio} · {resena.pais}
          </p>
        </FilaLista>
      ))}
    </ListaPanel>
  );
}

export default function PaginaResenasAdmin() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Reseñas" accion={{ href: "/admin/resenas/nueva", texto: "Agregar reseña" }} />
      <Suspense>
        <PanelResenas />
      </Suspense>
    </main>
  );
}
