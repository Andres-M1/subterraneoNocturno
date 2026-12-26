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
import { avisoNotasAlBorrar } from "@/lib/aviso-notas";
import { db } from "@/lib/db";
import { compararNombres } from "@/lib/nombres-bandas";
import { borrarBanda } from "./acciones";

async function PanelBandas() {
  await exigirAdmin();
  const bandas = (
    await db.banda.findMany({ include: { _count: { select: { notas: true } } } })
  ).sort((a, b) => compararNombres(a.nombre, b.nombre));

  if (bandas.length === 0) {
    return (
      <ListaVacia texto="Todavía no hay bandas." href="/admin/bandas/nueva" textoBoton="Agregar la primera" />
    );
  }

  return (
    <ListaPanel>
      {bandas.map((banda) => (
        <FilaLista
          key={banda.id}
          miniatura={
            <Image src={banda.imagenUrl} alt="" width={80} height={80} className={estiloMiniaturaFila} />
          }
          titulo={banda.nombre}
          acciones={
            <BotonLink href={`/admin/bandas/${banda.id}/editar`} aria-label={`Editar ${banda.nombre}`}>
              Editar
            </BotonLink>
          }
          borrar={
            <BotonBorrar
              id={banda.id}
              accion={borrarBanda}
              textoBoton="Borrar"
              mensajeConfirmacion={`¿Borrar la banda «${banda.nombre}»? Se borran sus datos y su imagen de la web.${avisoNotasAlBorrar(banda._count.notas)} No se puede deshacer.`}
            />
          }
        >
          <p>
            {banda.genero} · {banda.pais}
          </p>
        </FilaLista>
      ))}
    </ListaPanel>
  );
}

export default function PaginaBandasAdmin() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Bandas" accion={{ href: "/admin/bandas/nueva", texto: "Agregar banda" }} />
      <Suspense>
        <PanelBandas />
      </Suspense>
    </main>
  );
}
