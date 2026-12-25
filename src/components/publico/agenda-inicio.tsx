import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { obtenerRecitales, separarRecitales } from "@/lib/agenda";
import { partesDeFechaRecital } from "@/lib/fechas";
import { BloqueInicio } from "./bloque-inicio";
import { CuadroSumaTuRecital } from "./cuadro-suma-tu-recital";

const CANTIDAD_RECITALES = 3;

// Agenda del inicio: los próximos 3 recitales y "Sumá tu recital".
// Sin recitales próximos no se muestra (el número ocupa todo el ancho).
export async function AgendaInicio({ className = "" }: { className?: string }) {
  // Próximo o anterior depende del día de hoy: se calcula en cada visita.
  await connection();
  const { proximos } = separarRecitales(await obtenerRecitales());
  if (proximos.length === 0) return null;

  return (
    <BloqueInicio
      titulo="Agenda"
      enlace={{ href: "/agenda", texto: "Ver agenda" }}
      className={className}
    >
      <ul className="grid grid-cols-2 gap-3 @xl:grid-cols-4">
        {proximos.slice(0, CANTIDAD_RECITALES).map((recital) => {
          const { diaMes, anio } = partesDeFechaRecital(recital.fecha);
          return (
            <li key={recital.id}>
              <Link
                href="/agenda"
                className="group flex h-full flex-col overflow-hidden rounded-sm border border-linea bg-fondo transition-colors hover:border-acento"
              >
                {/* Flyer entero, con sus colores originales. */}
                <div className="relative aspect-[4/5]">
                  <Image
                    src={recital.flyerUrl}
                    alt={`Flyer de ${recital.titulo}`}
                    fill
                    sizes="(min-width: 1280px) 160px, (min-width: 768px) 22vw, 45vw"
                    className="object-contain"
                  />
                </div>
                <div className="flex flex-col gap-0.5 border-t border-linea p-2 text-center">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-acento-texto">
                    <time dateTime={recital.fecha.toISOString().slice(0, 10)}>
                      {diaMes} {anio}
                    </time>
                  </p>
                  <p className="line-clamp-2 text-xs leading-snug text-apagado">
                    {recital.lugar} · {recital.ciudad}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
        <li>
          <CuadroSumaTuRecital />
        </li>
      </ul>
    </BloqueInicio>
  );
}
