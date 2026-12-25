import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

// Etiqueta de caché de los ilustradores: el panel la refresca al crear, editar o borrar.
export const ETIQUETA_ILUSTRADORES = "ilustradores";

// Todos los ilustradores para la lista pública (el orden A-Z se arma al mostrarla).
export async function obtenerIlustradores() {
  "use cache";
  cacheTag(ETIQUETA_ILUSTRADORES);
  cacheLife("max");

  return db.ilustrador.findMany({
    select: { id: true, nombre: true, imagenUrl: true, pais: true },
  });
}

export type IlustradorEnLista = Awaited<ReturnType<typeof obtenerIlustradores>>[number];

// Un ilustrador con todos sus datos públicos.
export async function obtenerIlustrador(id: string) {
  "use cache";
  cacheTag(ETIQUETA_ILUSTRADORES);
  cacheLife("max");

  return db.ilustrador.findUnique({
    where: { id },
    select: {
      id: true,
      nombre: true,
      imagenUrl: true,
      pais: true,
      descripcion: true,
      linkInstagram: true,
      linkSitioWeb: true,
    },
  });
}

// Los últimos ilustradores cargados, para el inicio.
export async function obtenerIlustradoresRecientes(cantidad: number) {
  "use cache";
  cacheTag(ETIQUETA_ILUSTRADORES);
  cacheLife("max");

  return db.ilustrador.findMany({
    orderBy: [{ creadoEn: "desc" }, { id: "asc" }],
    take: cantidad,
    select: { id: true, nombre: true, imagenUrl: true, pais: true },
  });
}
