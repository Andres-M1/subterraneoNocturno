import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { BotonDestacar } from "@/components/admin/boton-destacar";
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

  return (
    <>
      <Link
        href="/admin/noticias/nueva"
        className="inline-flex min-h-11 items-center self-start rounded bg-acento px-4 font-medium text-fondo"
      >
        Agregar noticia
      </Link>

      {/* Arriba de la lista. Aparece cuando hay más destacadas de las que
          entran en el inicio, y se va solo al sacar el destacado de alguna. */}
      {cantidadDestacadas > CANTIDAD_NOTICIAS_INICIO && (
        <div className="flex flex-col gap-1 rounded border border-acento/60 border-l-4 border-l-acento bg-acento/10 p-4">
          <p className="font-bold">
            Tenés {cantidadDestacadas} noticias destacadas, pero en el inicio entran{" "}
            {CANTIDAD_NOTICIAS_INICIO}.
          </p>
          <p className="text-texto/80">
            Se muestran las {CANTIDAD_NOTICIAS_INICIO} más nuevas: son las que dicen «En el inicio».
            Si querés mostrar otra, sacale el destacado a una de esas.
          </p>
        </div>
      )}

      {noticias.length === 0 ? (
        <p className="text-texto/70">Todavía no hay noticias. Agregá la primera.</p>
      ) : (
        <ul className="flex flex-col gap-6">
          {noticias.map((noticia) => (
            <li key={noticia.id} className="flex gap-4">
              <Image
                src={noticia.imagenUrl}
                alt=""
                width={80}
                height={80}
                className="h-20 w-20 shrink-0 rounded bg-black object-contain"
              />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="font-medium break-words">{noticia.titulo}</p>
                <p className="flex flex-wrap items-center gap-2 text-sm text-texto/70">
                  {fechaLarga(noticia.fecha)}
                  {noticia.destacada && (
                    <span className="rounded border border-texto/40 px-2 text-texto">Destacada</span>
                  )}
                  {idsEnInicio.has(noticia.id) && (
                    <span className="rounded bg-acento px-2 font-medium text-fondo">En el inicio</span>
                  )}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/noticias/${noticia.id}/editar`}
                    className="inline-flex min-h-11 items-center px-2 underline"
                  >
                    Editar
                  </Link>
                  <BotonDestacar
                    id={noticia.id}
                    destacada={noticia.destacada}
                    accion={cambiarDestacada}
                  />
                  <BotonBorrar
                    id={noticia.id}
                    accion={borrarNoticia}
                    textoBoton="Borrar"
                    mensajeConfirmacion={`¿Borrar la noticia «${noticia.titulo}»? Se borran sus datos y su imagen de la web. No se puede deshacer.`}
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

export default function PaginaNoticiasAdmin() {
  return (
    <main className="flex flex-col gap-8 py-2">
      <h1 className="text-2xl font-bold">Noticias</h1>
      <Suspense>
        <PanelNoticias />
      </Suspense>
    </main>
  );
}
