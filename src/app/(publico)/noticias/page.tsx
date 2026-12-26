import type { Metadata } from "next";
import { TarjetaNoticia } from "@/components/publico/tarjeta-noticia";
import { TituloSeccion } from "@/components/publico/titulo-seccion";
import { obtenerNoticias } from "@/lib/noticias";

export const metadata: Metadata = { title: "Noticias · Subterráneo Nocturno" };

export default async function PaginaNoticias() {
  const noticias = await obtenerNoticias();

  return (
    <div className="flex flex-col gap-8">
      <TituloSeccion titulo="Noticias" nivel="h1" />
      {noticias.length > 0 ? (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
          {noticias.map((noticia) => (
            <li key={noticia.id}>
              <TarjetaNoticia noticia={noticia} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="leading-relaxed text-apagado">
          Todavía no hay noticias cargadas. Volvé pronto.
        </p>
      )}
    </div>
  );
}
