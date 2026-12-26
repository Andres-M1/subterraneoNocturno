import { connection } from "next/server";
import { obtenerRecitales, separarRecitales } from "@/lib/agenda";
import { fechaIso, partesDeFechaRecital } from "@/lib/fechas";
import { BloqueInicio } from "./bloque-inicio";
import { CarruselAgenda, type RecitalCarrusel } from "./carrusel-agenda";

// Agenda del inicio: carrusel con los recitales vigentes, desde el más
// próximo. El del día se sigue mostrando hasta que termina el día en
// Argentina; los pasados quedan en /agenda. Sin recitales vigentes no se
// muestra (el número ocupa todo el ancho).
export async function AgendaInicio({ className = "" }: { className?: string }) {
  // Vigente o pasado depende del día de hoy: se calcula en cada visita.
  await connection();
  const { proximos } = separarRecitales(await obtenerRecitales());
  if (proximos.length === 0) return null;

  // Al carrusel (que corre en el navegador) le llegan los textos ya armados.
  const recitales: RecitalCarrusel[] = proximos.map((recital) => {
    const { diaSemana, diaMes, anio } = partesDeFechaRecital(recital.fecha);
    return {
      id: recital.id,
      titulo: recital.titulo,
      flyerUrl: recital.flyerUrl,
      fechaIso: fechaIso(recital.fecha),
      fechaTexto: `${diaSemana} ${diaMes} ${anio}`,
      hora: recital.hora,
      lugar: recital.lugar,
      ciudad: recital.ciudad,
    };
  });

  return (
    <BloqueInicio
      titulo="Agenda"
      enlace={{ href: "/agenda", texto: "Ver agenda" }}
      className={className}
    >
      <CarruselAgenda recitales={recitales} />
    </BloqueInicio>
  );
}
