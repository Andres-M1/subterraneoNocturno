import type { Metadata } from "next";
import { FilaNota } from "@/components/publico/notas-relacionadas";
import { TituloSeccion } from "@/components/publico/titulo-seccion";
import { duenioDeNota, obtenerNotasRecientes } from "@/lib/notas";

export const metadata: Metadata = { title: "Notas · Subterráneo Nocturno" };

// Todas las notas, de la más nueva a la más vieja. No está en el menú:
// se llega desde "Ver todas" del inicio.
export default async function PaginaNotas() {
  const notas = await obtenerNotasRecientes();

  return (
    <div className="flex flex-col gap-8">
      <TituloSeccion titulo="Notas" nivel="h1" />
      {notas.length > 0 ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {notas.map((nota) => (
            <li key={nota.id}>
              <FilaNota nota={nota} duenio={duenioDeNota(nota)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="leading-relaxed text-apagado">Todavía no hay notas. Volvé pronto.</p>
      )}
    </div>
  );
}
