import type { Metadata } from "next";
import { ListaBandas } from "@/components/publico/lista-bandas";
import { TituloSeccion } from "@/components/publico/titulo-seccion";
import { obtenerBandas } from "@/lib/bandas";

export const metadata: Metadata = { title: "Bandas · Subterráneo Nocturno" };

export default async function PaginaBandas() {
  const bandas = await obtenerBandas();

  return (
    <div className="flex flex-col gap-8">
      <TituloSeccion titulo="Bandas" nivel="h1" />
      {bandas.length > 0 ? (
        <ListaBandas bandas={bandas} />
      ) : (
        <p className="leading-relaxed text-apagado">Todavía no hay bandas cargadas. Volvé pronto.</p>
      )}
    </div>
  );
}
