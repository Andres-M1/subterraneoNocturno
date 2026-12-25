import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CuadroSumaTuRecital } from "@/components/publico/cuadro-suma-tu-recital";
import { TarjetaRecital } from "@/components/publico/tarjeta-recital";
import { TituloSeccion } from "@/components/publico/titulo-seccion";
import { obtenerRecitales, separarRecitales, type RecitalPublico } from "@/lib/agenda";

export const metadata: Metadata = { title: "Agenda · Subterráneo Nocturno" };

function GrillaRecitales({ recitales, pasados = false }: { recitales: RecitalPublico[]; pasados?: boolean }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {recitales.map((recital) => (
        <li key={recital.id}>
          <TarjetaRecital recital={recital} pasado={pasados} />
        </li>
      ))}
      {/* Al final de los próximos: invitación a sumar un recital. */}
      {!pasados && (
        <li>
          <CuadroSumaTuRecital />
        </li>
      )}
    </ul>
  );
}

async function ContenidoAgenda() {
  // La separación depende del día de hoy: se calcula en cada visita.
  await connection();
  const { proximos, anteriores } = separarRecitales(await obtenerRecitales());

  return (
    <>
      <section className="flex flex-col gap-8">
        <TituloSeccion titulo="Próximos recitales" nivel="h1" />
        {proximos.length > 0 ? (
          <GrillaRecitales recitales={proximos} />
        ) : (
          <>
            <p className="leading-relaxed text-apagado">
              Por ahora no hay recitales anunciados. Volvé pronto.
            </p>
            <div className="max-w-xs">
              <CuadroSumaTuRecital />
            </div>
          </>
        )}
      </section>

      {anteriores.length > 0 && (
        <section className="flex flex-col gap-8">
          <TituloSeccion titulo="Recitales anteriores" />
          <GrillaRecitales recitales={anteriores} pasados />
        </section>
      )}
    </>
  );
}

export default function PaginaAgenda() {
  return (
    <div className="flex flex-col gap-14">
      <Suspense fallback={<p className="text-apagado">Cargando la agenda…</p>}>
        <ContenidoAgenda />
      </Suspense>
    </div>
  );
}
