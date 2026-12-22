import { cacheLife, cacheTag } from "next/cache";
import { tamanoDeArchivo } from "./blob";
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

  const numero = await db.numero.findUnique({
    where: { id },
    select: {
      id: true,
      titulo: true,
      numero: true,
      fecha: true,
      descripcion: true,
      portadaUrl: true,
      pdfUrl: true,
      linkDescarga: true,
    },
  });
  if (!numero) return null;
  return { ...numero, tamanoPdf: await tamanoDeArchivo(numero.pdfUrl) };
}
