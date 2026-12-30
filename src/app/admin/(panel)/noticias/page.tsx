import Image from "next/image";
import { Suspense } from "react";
import { BotonLink } from "@/components/admin/boton";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { BotonDestacar } from "@/components/admin/boton-destacar";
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
import { CANTIDAD_NOTICIAS_INICIO, elegirNoticiasInicio, ORDEN_NOTICIAS } from "@/lib/noticias";
import { borrarNoticia, cambiarDestacada } from "./acciones";

async function PanelNoticias() {
  await exigirAdmin();
  const noticias = await db.noticia.findMany({ orderBy: ORDEN_NOTICIAS });
  // Las mismas que muestra el inicio.
  const idsEnInicio = new Set(elegirNoticiasInicio(noticias).map((noticia) => noticia.id));
  const cantidadDestacadas = noticias.filter((noticia) => noticia.destacada).length;

  if (noticias.length === 0) {
    return (
      <ListaVacia texto="Todavía no hay noticias." href="/admin/noticias/nueva" textoBoton="Agregar la primera" />
    );
  }

  return (
    <>
      {/* Arriba de la lista. Aparece cuando hay más destacadas de las que
          entran en el inicio, y se va solo al sacar el destacado de alguna. */}
      {cantidadDestacadas > CANTIDAD_NOTICIAS_INICIO && (
        <div className="flex flex-col gap-1 rounded-sm border border-acento/60 border-l-4 border-l-acento bg-superficie/95 p-4">
          <p className="font-bold">
            Tenés {cantidadDestacadas} noticias destacadas, pero en el inicio entran{" "}
            {CANTIDAD_NOTICIAS_INICIO}.
          </p>
          <p className="text-apagado">
            Se muestran las {CANTIDAD_NOTICIAS_INICIO} más nuevas: son las que dicen «En el inicio».
            Si querés mostrar otra, sacale el destacado a una de esas.
          </p>
        </div>
      )}

      <ListaPanel>
        {noticias.map((noticia) => (
          <FilaLista
            key={noticia.id}
            miniatura={
              <Image src={noticia.imagenUrl} alt="" width={80} height={80} className={estiloMiniaturaFila} />
            }
            titulo={noticia.titulo}
            acciones={
              <>
                <BotonLink href={`/admin/noticias/${noticia.id}/editar`} aria-label={`Editar ${noticia.titulo}`}>
                  Editar
                </BotonLink>
                <BotonDestacar id={noticia.id} destacada={noticia.destacada} accion={cambiarDestacada} />
              </>
            }
            borrar={
              <BotonBorrar
                id={noticia.id}
                accion={borrarNoticia}
                textoBoton="Borrar"
                mensajeConfirmacion={`¿Borrar la noticia «${noticia.titulo}»? Se borran sus datos y su imagen de la web. No se puede deshacer.`}
              />
            }
          >
            <p className="flex flex-wrap items-center gap-2">
              {fechaLarga(noticia.fecha)}
              {noticia.destacada && (
                <span className="rounded-sm border border-linea-fuerte px-2 text-xs uppercase tracking-wider text-texto">
                  Destacada
                </span>
              )}
              {idsEnInicio.has(noticia.id) && (
                <span className="rounded-sm bg-acento px-2 text-xs font-bold uppercase tracking-wider text-sobre-acento">
                  En el inicio
                </span>
              )}
            </p>
          </FilaLista>
        ))}
      </ListaPanel>
    </>
  );
}

export default function PaginaNoticiasAdmin() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Noticias" accion={{ href: "/admin/noticias/nueva", texto: "Agregar noticia" }} />
      <Suspense>
        <PanelNoticias />
      </Suspense>
    </main>
  );
}
