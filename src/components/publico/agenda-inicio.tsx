import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { obtenerRecitales, separarRecitales, type RecitalPublico } from "@/lib/agenda";
import { partesDeFechaRecital } from "@/lib/fechas";
import { BloqueInicio } from "./bloque-inicio";

const CANTIDAD_RECITALES = 3;

const estiloTarjeta =
  "group flex flex-1 overflow-hidden rounded-sm border border-linea bg-fondo transition-colors hover:border-acento";

// Agenda del inicio: los próximos 3 recitales. Sin recitales próximos no se
// muestra (el número ocupa todo el ancho). Al lado del número se estira a su
// alto, y los flyers lo llenan en filas, con el flyer a la izquierda y los
// datos a la derecha. Uno solo va grande, con su forma real.
export async function AgendaInicio({ className = "" }: { className?: string }) {
  // Próximo o anterior depende del día de hoy: se calcula en cada visita.
  await connection();
  const { proximos } = separarRecitales(await obtenerRecitales());
  if (proximos.length === 0) return null;
  const recitales = proximos.slice(0, CANTIDAD_RECITALES);

  // Un solo recital: el flyer en su forma real y los datos justo debajo. El
  // bloque no se estira al alto del número, así no queda un hueco abajo.
  if (recitales.length === 1) {
    const [recital] = recitales;
    return (
      <BloqueInicio
        titulo="Agenda"
        enlace={{ href: "/agenda", texto: "Ver agenda" }}
        className={`${className} self-start`}
      >
        {/* Angosto (al lado del número): flyer arriba y datos abajo.
            Ancho (debajo del número): flyer a la izquierda y datos al lado. */}
        <Link href="/agenda" className={`${estiloTarjeta} flex-col @xl:flex-row @xl:items-center`}>
          <Image
            src={recital.flyerUrl}
            alt={`Flyer de ${recital.titulo}`}
            width={400}
            height={500}
            sizes="(min-width: 1024px) 420px, 90vw"
            className="h-auto w-full @xl:w-72 @xl:self-start @xl:border-r @xl:border-linea"
          />
          <DatosRecital
            recital={recital}
            className="border-t border-linea p-3 @xl:border-t-0 @xl:p-5"
          />
        </Link>
      </BloqueInicio>
    );
  }

  return (
    <BloqueInicio
      titulo="Agenda"
      enlace={{ href: "/agenda", texto: "Ver agenda" }}
      className={className}
    >
      <ul className="flex flex-1 flex-col gap-3">
        {recitales.map((recital) => (
          <li key={recital.id} className="flex flex-1">
            <Link href="/agenda" className={`${estiloTarjeta} min-h-36 items-stretch`}>
              {/* El flyer toma el alto de la fila y su ancho sale de la proporción. */}
              <div className="relative aspect-[4/5] max-w-[55%] shrink-0 self-stretch border-r border-linea">
                <Flyer recital={recital} sizes="(min-width: 1024px) 240px, 45vw" />
              </div>
              <DatosRecital recital={recital} className="min-w-0 self-center p-3" />
            </Link>
          </li>
        ))}
      </ul>
    </BloqueInicio>
  );
}

// Flyer entero, con sus colores originales.
function Flyer({ recital, sizes }: { recital: RecitalPublico; sizes: string }) {
  return (
    <Image
      src={recital.flyerUrl}
      alt={`Flyer de ${recital.titulo}`}
      fill
      sizes={sizes}
      className="object-contain"
    />
  );
}

function DatosRecital({ recital, className }: { recital: RecitalPublico; className: string }) {
  const { diaSemana, diaMes, anio } = partesDeFechaRecital(recital.fecha);
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <p className="text-xs font-bold uppercase tracking-[0.1em] text-acento-texto">
        <time dateTime={recital.fecha.toISOString().slice(0, 10)}>
          {diaSemana} {diaMes} {anio}
        </time>
        {recital.hora && <span className="whitespace-nowrap text-texto"> · {recital.hora} h</span>}
      </p>
      <p className="font-titulo text-xl uppercase leading-tight tracking-wide break-words">
        {recital.titulo}
      </p>
      <p className="text-xs leading-snug break-words text-apagado">
        {recital.lugar} · {recital.ciudad}
      </p>
    </div>
  );
}
