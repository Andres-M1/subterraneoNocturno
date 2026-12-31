import type { RecitalPublico } from "@/lib/agenda";
import { partesDeFechaRecital } from "@/lib/fechas";
import { linkPerfilInstagram } from "@/lib/validaciones";
import { BotonCopiarAlias } from "./boton-copiar-alias";
import { estiloBotonPrincipal, estiloTarjeta } from "./estilos";
import { ImagenAmpliable } from "./imagen-ampliable";

type Props = { recital: RecitalPublico; pasado?: boolean };

// Un "@usuario" solo es un link a Instagram; lo demás, texto para copiar.
function ContactoComprobante({ contacto }: { contacto: string }) {
  const linkPerfil = linkPerfilInstagram(contacto);
  return (
    <p className="wrap-anywhere text-texto">
      Enviá el comprobante a:{" "}
      {linkPerfil ? (
        <a
          href={linkPerfil}
          target="_blank"
          rel="noopener noreferrer"
          translate="no"
          className="inline-block max-w-full py-1 font-bold text-acento-texto underline underline-offset-4"
        >
          {contacto}
        </a>
      ) : (
        <span className="font-bold select-text">{contacto}</span>
      )}
    </p>
  );
}

export function TarjetaRecital({ recital, pasado = false }: Props) {
  const { diaSemana, diaMes, anio } = partesDeFechaRecital(recital.fecha);
  return (
    <article className={`${estiloTarjeta} flex h-full flex-col overflow-hidden`}>
      <ImagenAmpliable
        url={recital.flyerUrl}
        descripcion={`Flyer de ${recital.titulo}`}
        forma="flyer"
        sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 92vw"
      />
      <div className="flex flex-1 flex-col gap-3 border-t border-linea p-4">
        <p className="text-sm font-bold uppercase tracking-[0.15em] text-acento-texto">
          <time dateTime={recital.fecha.toISOString().slice(0, 10)}>
            {diaSemana} {diaMes} {anio}
          </time>
          {recital.hora && <span className="text-texto"> · {recital.hora} h</span>}
        </p>
        <h3 className="font-titulo text-2xl uppercase leading-tight tracking-wide break-words">
          {recital.titulo}
        </h3>
        <p className="text-sm text-apagado">
          {recital.lugar} · {recital.ciudad}
        </p>
        {recital.linkEntradas && !pasado && (
          <a
            href={recital.linkEntradas}
            target="_blank"
            rel="noopener noreferrer"
            className={`${estiloBotonPrincipal} mt-auto self-start`}
          >
            Entradas
          </a>
        )}
        {recital.aliasTransferencia && !pasado && (
          <div
            className={`flex flex-col gap-2 rounded-sm border border-linea-fuerte bg-fondo/40 p-3 text-sm ${recital.linkEntradas ? "" : "mt-auto"}`}
          >
            <p className="text-apagado">Entradas por transferencia</p>
            <BotonCopiarAlias alias={recital.aliasTransferencia}>
              {recital.titularTransferencia && (
                <p className="break-words text-apagado">A nombre de {recital.titularTransferencia}</p>
              )}
            </BotonCopiarAlias>
            {recital.contactoComprobante && (
              <ContactoComprobante contacto={recital.contactoComprobante} />
            )}
          </div>
        )}
      </div>
    </article>
  );
}
