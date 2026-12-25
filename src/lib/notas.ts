import { cacheLife, cacheTag } from "next/cache";
import { ETIQUETA_BANDAS } from "./bandas";
import { db } from "./db";
import { ETIQUETA_ILUSTRADORES } from "./ilustradores";

// Etiqueta de caché de las notas: el panel la refresca al crear, editar o
// borrar una nota, y al borrar un ilustrador o una banda (sus notas quedan sin dueño).
export const ETIQUETA_NOTAS = "notas";

// Las más nuevas primero.
const ORDEN_NOTAS = [{ fecha: "desc" as const }, { creadoEn: "desc" as const }, { id: "asc" as const }];

const CAMPOS_NOTA_EN_LISTA = {
  id: true,
  titulo: true,
  fecha: true,
  autor: true,
  paginasUrls: true,
} as const;

// Una nota con todos sus datos públicos y el nombre de su dueño, si tiene.
export async function obtenerNota(id: string) {
  "use cache";
  // El nombre del dueño viene de Bandas o Ilustradores.
  cacheTag(ETIQUETA_NOTAS, ETIQUETA_BANDAS, ETIQUETA_ILUSTRADORES);
  cacheLife("max");

  return db.nota.findUnique({
    where: { id },
    select: {
      id: true,
      titulo: true,
      fecha: true,
      autor: true,
      texto: true,
      paginasUrls: true,
      ilustrador: { select: { id: true, nombre: true } },
      banda: { select: { id: true, nombre: true } },
    },
  });
}

export async function obtenerNotasDeIlustrador(idIlustrador: string) {
  "use cache";
  cacheTag(ETIQUETA_NOTAS);
  cacheLife("max");

  return db.nota.findMany({
    where: { ilustradorId: idIlustrador },
    orderBy: ORDEN_NOTAS,
    select: CAMPOS_NOTA_EN_LISTA,
  });
}

export async function obtenerNotasDeBanda(idBanda: string) {
  "use cache";
  cacheTag(ETIQUETA_NOTAS);
  cacheLife("max");

  return db.nota.findMany({
    where: { bandaId: idBanda },
    orderBy: ORDEN_NOTAS,
    select: CAMPOS_NOTA_EN_LISTA,
  });
}

export type NotaEnLista = Awaited<ReturnType<typeof obtenerNotasDeBanda>>[number];
