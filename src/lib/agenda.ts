import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { fechaIso, hoyEnArgentina } from "./fechas";

// Etiqueta de caché de la agenda: el panel la refresca al crear, editar o borrar.
export const ETIQUETA_AGENDA = "agenda";

// Todos los recitales, cacheados hasta que el admin cambie alguno.
// La separación entre próximos y anteriores se hace en cada visita.
export async function obtenerRecitales() {
  "use cache";
  cacheTag(ETIQUETA_AGENDA);
  cacheLife("max");

  return db.recital.findMany({
    orderBy: [{ fecha: "asc" }, { hora: "asc" }],
    select: {
      id: true,
      titulo: true,
      fecha: true,
      hora: true,
      lugar: true,
      ciudad: true,
      flyerUrl: true,
      linkEntradas: true,
      aliasTransferencia: true,
      titularTransferencia: true,
      contactoComprobante: true,
    },
  });
}

export type RecitalPublico = Awaited<ReturnType<typeof obtenerRecitales>>[number];

// Un recital pasa a "anteriores" al día siguiente, en hora de Argentina:
// así sigue como próximo toda la noche del show, aunque empiece tarde.
// Próximos: del más cercano al más lejano. Anteriores: del más reciente al más viejo.
export function separarRecitales<T extends { fecha: Date }>(recitales: T[], ahora = new Date()) {
  const hoy = hoyEnArgentina(ahora);
  const proximos = recitales.filter((recital) => fechaIso(recital.fecha) >= hoy);
  const anteriores = recitales.filter((recital) => fechaIso(recital.fecha) < hoy).reverse();
  return { proximos, anteriores };
}
