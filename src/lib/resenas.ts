import { cacheLife, cacheTag } from "next/cache";
import { ETIQUETA_BANDAS } from "./bandas";
import { db } from "./db";
import { normalizarNombreBanda } from "./nombres-bandas";

// Etiqueta de caché de las reseñas: el panel la refresca al crear, editar o borrar.
export const ETIQUETA_RESENAS = "resenas";

// Todas las reseñas para la grilla pública, las últimas cargadas primero.
export async function obtenerResenas() {
  "use cache";
  cacheTag(ETIQUETA_RESENAS);
  cacheLife("max");

  return db.resena.findMany({
    orderBy: [{ creadoEn: "desc" }, { id: "asc" }],
    select: { id: true, banda: true, disco: true, anio: true, pais: true, imagenUrl: true },
  });
}

export type ResenaEnLista = Awaited<ReturnType<typeof obtenerResenas>>[number];

// Una reseña con todos sus datos públicos.
export async function obtenerResena(id: string) {
  "use cache";
  cacheTag(ETIQUETA_RESENAS);
  cacheLife("max");

  return db.resena.findUnique({
    where: { id },
    select: { id: true, banda: true, disco: true, anio: true, pais: true, imagenUrl: true },
  });
}

// Id de la banda cargada en Bandas con ese nombre (sin importar mayúsculas,
// tildes ni espacios), o null si no está. Se refresca cuando cambian las bandas.
export async function obtenerIdBandaPorNombre(nombre: string) {
  "use cache";
  cacheTag(ETIQUETA_BANDAS);
  cacheLife("max");

  const banda = await db.banda.findUnique({
    where: { nombreNormalizado: normalizarNombreBanda(nombre) },
    select: { id: true },
  });
  return banda?.id ?? null;
}
