import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TituloSeccion } from "@/components/publico/titulo-seccion";
import { MOSTRAR_SOBRE_EL_ZINE } from "@/lib/sitio";

export const metadata: Metadata = MOSTRAR_SOBRE_EL_ZINE
  ? { title: "Sobre el zine · Subterráneo Nocturno" }
  : {};

export default function PaginaSobre() {
  if (!MOSTRAR_SOBRE_EL_ZINE) notFound();

  return (
    <div className="flex flex-col gap-8">
      <TituloSeccion titulo="Sobre el zine" nivel="h1" />
      <div className="flex max-w-prose flex-col gap-4 leading-relaxed">
        <p>
          Subterráneo Nocturno nació en 1990 en la ciudad de La Plata, Argentina, fundado por Hugo
          Franco ante la necesidad urgente de darle voz y visibilidad a una escena que quedaba por
          fuera de los circuitos comerciales. Poco tiempo después me sumé al proyecto (Gabriel
          Moabro), y juntos encaramos la tarea de sostener este espacio de trinchera, dedicado a la
          difusión sin filtros del under local e internacional.
        </p>
        <p>
          Tras un impasse, el fanzine vuelve hoy en formato digital, adaptando el soporte pero
          manteniendo intacta la esencia de siempre: propagar el heavy metal, thrash, death, black,
          doom y grindcore desde abajo, con la autogestión como bandera.
        </p>
      </div>
    </div>
  );
}
