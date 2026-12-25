import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

// Etiqueta de caché de las bandas: el panel la refresca al crear, editar o borrar.
export const ETIQUETA_BANDAS = "bandas";

// Todas las bandas para la lista pública (el orden A-Z se arma al mostrarla).
export async function obtenerBandas() {
  "use cache";
  cacheTag(ETIQUETA_BANDAS);
  cacheLife("max");

  return db.banda.findMany({
    select: { id: true, nombre: true, imagenUrl: true, pais: true, genero: true },
  });
}

export type BandaEnLista = Awaited<ReturnType<typeof obtenerBandas>>[number];

// Una banda con todos sus datos públicos.
export async function obtenerBanda(id: string) {
  "use cache";
  cacheTag(ETIQUETA_BANDAS);
  cacheLife("max");

  return db.banda.findUnique({
    where: { id },
    select: {
      id: true,
      nombre: true,
      imagenUrl: true,
      pais: true,
      genero: true,
      descripcion: true,
      linkInstagram: true,
      linkBandcamp: true,
      linkSpotify: true,
      linkYoutube: true,
      linkSitioWeb: true,
    },
  });
}

// Las últimas bandas cargadas, para el inicio.
export async function obtenerBandasRecientes(cantidad: number) {
  "use cache";
  cacheTag(ETIQUETA_BANDAS);
  cacheLife("max");

  return db.banda.findMany({
    orderBy: [{ creadoEn: "desc" }, { id: "asc" }],
    take: cantidad,
    select: { id: true, nombre: true, imagenUrl: true, pais: true, genero: true },
  });
}
