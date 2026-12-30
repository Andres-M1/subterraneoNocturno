import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { esquemaTema, type Tema } from "./validaciones";

// Etiqueta de caché del tema: el panel la refresca al cambiarlo.
export const ETIQUETA_TEMA = "tema";

const TEMA_POR_DEFECTO: Tema = "turquesa";

// La tabla tiene una sola fila, siempre con este id.
export const ID_APARIENCIA = 1;

async function leerTema(): Promise<Tema> {
  "use cache";
  cacheTag(ETIQUETA_TEMA);
  cacheLife("max");

  const apariencia = await db.apariencia.findUnique({ where: { id: ID_APARIENCIA } });
  // Sin fila, o con un valor que no conocemos, va el de siempre.
  return esquemaTema.catch(TEMA_POR_DEFECTO).parse(apariencia?.tema);
}

// Con caché corta: una página armada mientras la base fallaba se vuelve a
// armar al minuto, en lugar de quedar en Turquesa por mucho tiempo.
async function temaDeRespaldo(): Promise<Tema> {
  "use cache";
  cacheTag(ETIQUETA_TEMA);
  cacheLife({ stale: 60, revalidate: 60, expire: 60 * 60 });

  return TEMA_POR_DEFECTO;
}

// Tema elegido en el panel. Nunca falla: si la base no responde, Turquesa.
export async function obtenerTema(): Promise<Tema> {
  try {
    return await leerTema();
  } catch (error) {
    console.error("Error al leer el tema:", error);
    return temaDeRespaldo();
  }
}
