import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

// Etiqueta de caché de las noticias: el panel la refresca al crear, editar,
// borrar o destacar una.
export const ETIQUETA_NOTICIAS = "noticias";

export const CANTIDAD_NOTICIAS_INICIO = 3;

// Las más nuevas primero (por fecha y, el mismo día, la última cargada).
export const ORDEN_NOTICIAS = [
  { fecha: "desc" as const },
  { creadoEn: "desc" as const },
  { id: "asc" as const },
];

// Todas las noticias para la grilla pública y el inicio.
export async function obtenerNoticias() {
  "use cache";
  cacheTag(ETIQUETA_NOTICIAS);
  cacheLife("max");

  return db.noticia.findMany({
    orderBy: ORDEN_NOTICIAS,
    select: { id: true, titulo: true, fecha: true, texto: true, imagenUrl: true, destacada: true },
  });
}

export type NoticiaEnLista = Awaited<ReturnType<typeof obtenerNoticias>>[number];

// Una noticia con todos sus datos públicos.
export async function obtenerNoticia(id: string) {
  "use cache";
  cacheTag(ETIQUETA_NOTICIAS);
  cacheLife("max");

  return db.noticia.findUnique({
    where: { id },
    select: { id: true, titulo: true, fecha: true, texto: true, link: true, imagenUrl: true },
  });
}

// Las 3 del inicio: primero las destacadas, de la más nueva a la más vieja,
// y se completa con las últimas que no lo están (sin repetir). Recibe las
// noticias ya ordenadas con ORDEN_NOTICIAS. La usan el inicio y el panel
// (marca "En el inicio"), así siempre coinciden.
export function elegirNoticiasInicio<T extends { destacada: boolean }>(noticiasOrdenadas: T[]) {
  const destacadas = noticiasOrdenadas.filter((noticia) => noticia.destacada);
  const resto = noticiasOrdenadas.filter((noticia) => !noticia.destacada);
  return [...destacadas, ...resto].slice(0, CANTIDAD_NOTICIAS_INICIO);
}
