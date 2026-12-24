import type { Metadata } from "next";
import { TextoProvisorio } from "@/components/publico/texto-provisorio";
import { TituloSeccion } from "@/components/publico/titulo-seccion";

export const metadata: Metadata = { title: "Sobre el zine · Subterráneo Nocturno" };

export default function PaginaSobre() {
  return (
    <div className="flex flex-col gap-8">
      <TituloSeccion titulo="Sobre el zine" nivel="h1" />
      <TextoProvisorio>
        <div className="flex max-w-prose flex-col gap-4 leading-relaxed">
          <p>
            Acá va la presentación del zine: quiénes lo hacen, desde cuándo y por qué.
          </p>
          <p>
            Un segundo párrafo puede contar qué bandas y qué escena cubre cada número.
            Reemplazar por el texto definitivo.
          </p>
        </div>
      </TextoProvisorio>
    </div>
  );
}
