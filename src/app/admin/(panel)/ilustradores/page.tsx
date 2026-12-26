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
import { borrarIlustrador } from "./acciones";

async function PanelIlustradores() {
  await exigirAdmin();
  const ilustradores = (
    await db.ilustrador.findMany({ include: { _count: { select: { notas: true } } } })
  ).sort((a, b) => compararNombres(a.nombre, b.nombre));

  if (ilustradores.length === 0) {
    return (
      <ListaVacia
        texto="Todavía no hay ilustradores."
        href="/admin/ilustradores/nuevo"
        textoBoton="Agregar el primero"
      />
    );
  }

  return (
    <ListaPanel>
      {ilustradores.map((ilustrador) => (
        <FilaLista
          key={ilustrador.id}
          miniatura={
            <Image src={ilustrador.imagenUrl} alt="" width={80} height={80} className={estiloMiniaturaFila} />
          }
          titulo={ilustrador.nombre}
          acciones={
            <BotonLink
              href={`/admin/ilustradores/${ilustrador.id}/editar`}
              aria-label={`Editar ${ilustrador.nombre}`}
            >
              Editar
            </BotonLink>
          }
          borrar={
            <BotonBorrar
              id={ilustrador.id}
              accion={borrarIlustrador}
              textoBoton="Borrar"
              mensajeConfirmacion={`¿Borrar a «${ilustrador.nombre}»? Se borran sus datos y su imagen de la web.${avisoNotasAlBorrar(ilustrador._count.notas)} No se puede deshacer.`}
            />
          }
        >
          <p>
            {ilustrador.pais}
            {ilustrador._count.notas > 0 &&
              ` · ${ilustrador._count.notas} ${ilustrador._count.notas === 1 ? "nota" : "notas"}`}
          </p>
        </FilaLista>
      ))}
    </ListaPanel>
  );
}

export default function PaginaIlustradoresAdmin() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel
        titulo="Ilustradores"
        accion={{ href: "/admin/ilustradores/nuevo", texto: "Agregar ilustrador" }}
      />
      <Suspense>
        <PanelIlustradores />
      </Suspense>
    </main>
  );
}
