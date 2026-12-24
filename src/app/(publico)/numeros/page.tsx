import type { Metadata } from "next";
import { BuscadorEdiciones } from "@/components/publico/buscador-ediciones";
import { TituloSeccion } from "@/components/publico/titulo-seccion";
import { obtenerNumerosPublicos } from "@/lib/numeros";

export const metadata: Metadata = { title: "Ediciones · Subterráneo Nocturno" };

export default async function PaginaEdiciones() {
  const numeros = await obtenerNumerosPublicos();

  return (
    <div className="flex flex-col gap-8">
      <TituloSeccion titulo="Ediciones" nivel="h1" />
      {numeros.length > 0 ? (
        <BuscadorEdiciones numeros={numeros} />
      ) : (
        <p className="leading-relaxed text-apagado">
          Todavía no hay ediciones publicadas. Volvé pronto.
        </p>
      )}
    </div>
  );
}
