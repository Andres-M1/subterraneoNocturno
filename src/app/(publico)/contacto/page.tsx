import type { Metadata } from "next";
import { estiloBotonPrincipal, estiloBotonSecundario } from "@/components/publico/estilos";
import { FlechaAcento } from "@/components/publico/flecha-acento";
import { IconoInstagram } from "@/components/publico/icono-instagram";
import { TituloSeccion } from "@/components/publico/titulo-seccion";
import { LINKS_EXTERNOS } from "@/lib/sitio";

export const metadata: Metadata = { title: "Contacto · Subterráneo Nocturno" };

export default function PaginaContacto() {
  // Cada botón aparece solo si su link está cargado en src/lib/sitio.ts.
  const { instagram, archivoCompletoDrive } = LINKS_EXTERNOS;
  const hayLinks = Boolean(instagram || archivoCompletoDrive);

  return (
    <div className="flex flex-col gap-8">
      <TituloSeccion titulo="Contacto" nivel="h1" />
      {hayLinks ? (
        <div className="flex flex-wrap gap-4">
          {instagram && (
            <a
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              className={estiloBotonPrincipal}
            >
              <IconoInstagram className="h-4 w-4" />
              Instagram
            </a>
          )}
          {archivoCompletoDrive && (
            <a
              href={archivoCompletoDrive}
              target="_blank"
              rel="noopener noreferrer"
              className={estiloBotonSecundario}
            >
              Archivo completo en Drive
              <FlechaAcento />
            </a>
          )}
        </div>
      ) : (
        <p className="leading-relaxed text-apagado">Pronto vas a encontrar acá cómo contactarnos.</p>
      )}
    </div>
  );
}
