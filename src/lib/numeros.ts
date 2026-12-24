import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

// Etiqueta de caché de los números. Las páginas públicas que lean números
// con "use cache" deben usar cacheTag(ETIQUETA_NUMEROS) para refrescarse
// cuando el admin crea, edita o borra uno.
export const ETIQUETA_NUMEROS = "numeros";

// Datos públicos de un número, cacheados hasta que el admin lo cambie.
export async function obtenerNumeroPublico(id: string) {
  "use cache";
  cacheTag(ETIQUETA_NUMEROS);
  cacheLife("max");

  return db.numero.findUnique({
    where: { id },
    select: {
      id: true,
      titulo: true,
      numero: true,
      fecha: true,
      descripcion: true,
      portadaUrl: true,
      linkCarpetaDrive: true,
      linkFlipbook: true,
    },
  });
}

// Todos los números para la parte pública, del más nuevo al más viejo.
// Son pocos: se traen juntos y el buscador de Ediciones filtra en el navegador.
export async function obtenerNumerosPublicos() {
  "use cache";
  cacheTag(ETIQUETA_NUMEROS);
  cacheLife("max");

  return db.numero.findMany({
    orderBy: { numero: "desc" },
    select: {
      id: true,
      titulo: true,
      numero: true,
      fecha: true,
      descripcion: true,
      portadaUrl: true,
    },
  });
}

export type NumeroPublico = Awaited<ReturnType<typeof obtenerNumerosPublicos>>[number];
