import type { Metadata } from "next";
import { ListaIlustradores } from "@/components/publico/lista-ilustradores";
import { TituloSeccion } from "@/components/publico/titulo-seccion";
import { obtenerIlustradores } from "@/lib/ilustradores";

export const metadata: Metadata = { title: "El Arte Ilustrado del Metal · Subterráneo Nocturno" };

export default async function PaginaIlustradores() {
  const ilustradores = await obtenerIlustradores();

  return (
    <div className="flex flex-col gap-8">
      <TituloSeccion titulo="El Arte Ilustrado del Metal" nivel="h1" />
      {ilustradores.length > 0 ? (
        <ListaIlustradores ilustradores={ilustradores} />
      ) : (
        <p className="leading-relaxed text-apagado">
          Todavía no hay ilustradores cargados. Volvé pronto.
        </p>
      )}
    </div>
  );
}
