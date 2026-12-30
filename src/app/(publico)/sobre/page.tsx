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
          Subterráneo Nocturno es un fanzine fundado en 1990 en la ciudad de La Plata, Argentina, y
          hecho por Gabriel Moabro.
        </p>
        <p>
          Está dedicado a la difusión de bandas under de heavy metal, thrash, death, black, doom y
          grindcore.
        </p>
      </div>
    </div>
  );
}
