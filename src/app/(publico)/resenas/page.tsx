import type { Metadata } from "next";
import { TarjetaResena } from "@/components/publico/tarjeta-resena";
import { TituloSeccion } from "@/components/publico/titulo-seccion";
import { obtenerResenas } from "@/lib/resenas";

export const metadata: Metadata = { title: "Reseñas · Subterráneo Nocturno" };

export default async function PaginaResenas() {
  const resenas = await obtenerResenas();

  return (
    <div className="flex flex-col gap-8">
      <TituloSeccion titulo="Reseñas" nivel="h1" />
      {resenas.length > 0 ? (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
          {resenas.map((resena) => (
            <li key={resena.id}>
              <TarjetaResena resena={resena} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="leading-relaxed text-apagado">
          Todavía no hay reseñas cargadas. Volvé pronto.
        </p>
      )}
    </div>
  );
}
