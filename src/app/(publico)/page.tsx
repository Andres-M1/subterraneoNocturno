import Link from "next/link";
import { Suspense } from "react";
import { AgendaInicio } from "@/components/publico/agenda-inicio";
import { BloqueInicio } from "@/components/publico/bloque-inicio";
import { estiloEtiqueta } from "@/components/publico/estilos";
import { MiniaturaInicio } from "@/components/publico/miniatura-inicio";
import { FilaNota } from "@/components/publico/notas-relacionadas";
import { NumeroDestacado } from "@/components/publico/numero-destacado";
import { SeparadorMetal } from "@/components/publico/separador-metal";
import { TextoProvisorio } from "@/components/publico/texto-provisorio";
import { obtenerBandasRecientes } from "@/lib/bandas";
import { mesYAnio } from "@/lib/fechas";
import { obtenerIlustradoresRecientes } from "@/lib/ilustradores";
import { duenioDeNota, obtenerNotasRecientes } from "@/lib/notas";
import { obtenerNumerosPublicos } from "@/lib/numeros";
import { obtenerResenas } from "@/lib/resenas";
import { NOMBRE_SITIO } from "@/lib/sitio";

const CANTIDAD_MINIATURAS = 4;
const CANTIDAD_NOTAS = 3;

// Cómo se estiran los bloques en su fila: arriba, el número ocupa el doble
// que la agenda; abajo, todos parecido. Con flex-wrap, los de la última fila
// se estiran para llenarla: si falta un bloque, no queda un hueco.
const ANCHO_PROTAGONISTA = "flex-[2_1_34rem]";
const ANCHO_AGENDA = "flex-[1_1_19rem]";
const ANCHO_BLOQUE = "flex-[1_1_19rem]";

// Grilla de miniaturas dentro de un bloque: 2 por fila, 4 si el bloque es ancho.
const GRILLA_MINIATURAS = "grid grid-cols-2 gap-3 @lg:grid-cols-4";

export default async function PaginaInicio() {
  const [numeros, resenas, bandas, ilustradores, notas] = await Promise.all([
    obtenerNumerosPublicos(),
    obtenerResenas(),
    obtenerBandasRecientes(CANTIDAD_MINIATURAS),
    obtenerIlustradoresRecientes(CANTIDAD_MINIATURAS),
    obtenerNotasRecientes(CANTIDAD_NOTAS),
  ]);
  const [ultimoNumero, ...anteriores] = numeros;
  const ultimasEdiciones = anteriores.slice(0, CANTIDAD_MINIATURAS);
  const ultimasResenas = resenas.slice(0, CANTIDAD_MINIATURAS);

  return (
    <div className="flex flex-col gap-6">
      {/* items-start: la agenda no se estira hasta el alto del número. */}
      <div className="flex flex-wrap items-start gap-6">
        {ultimoNumero ? (
          <NumeroDestacado numero={ultimoNumero} className={ANCHO_PROTAGONISTA} />
        ) : (
          <section className={`bloque-zine flex flex-col items-start gap-6 rounded-sm p-6 sm:p-8 ${ANCHO_PROTAGONISTA}`}>
            <p className={estiloEtiqueta}>Próximamente</p>
            <h1 className="font-titulo text-5xl uppercase leading-[0.9] break-words sm:text-7xl">
              {NOMBRE_SITIO}
            </h1>
            <div className="w-full max-w-md">
              <SeparadorMetal posicion="izquierda" />
            </div>
            <p className="max-w-prose leading-relaxed text-apagado">
              Todavía no hay ediciones publicadas. Volvé pronto.
            </p>
          </section>
        )}
        {/* Depende del día de hoy: llega un instante después que el resto. */}
        <Suspense fallback={null}>
          <AgendaInicio className={ANCHO_AGENDA} />
        </Suspense>
      </div>

      <div className="flex flex-wrap gap-6">
        {ultimasEdiciones.length > 0 && (
          <BloqueInicio
            titulo="Últimas ediciones"
            enlace={{ href: "/numeros", texto: "Ver todas" }}
            className={ANCHO_BLOQUE}
          >
            <ul className={GRILLA_MINIATURAS}>
              {ultimasEdiciones.map((numero) => (
                <li key={numero.id}>
                  <MiniaturaInicio
                    href={`/numeros/${numero.id}`}
                    imagenUrl={numero.portadaUrl}
                    forma="portada"
                    etiqueta={`#${numero.numero}`}
                    titulo={numero.titulo}
                    detalle={mesYAnio(numero.fecha)}
                  />
                </li>
              ))}
            </ul>
          </BloqueInicio>
        )}

        {ultimasResenas.length > 0 && (
          <BloqueInicio
            titulo="Reseñas"
            enlace={{ href: "/resenas", texto: "Ver todas" }}
            className={ANCHO_BLOQUE}
          >
            <ul className={GRILLA_MINIATURAS}>
              {ultimasResenas.map((resena) => (
                <li key={resena.id}>
                  <MiniaturaInicio
                    href={`/resenas/${resena.id}`}
                    imagenUrl={resena.imagenUrl}
                    forma="cuadrada"
                    etiqueta={resena.banda}
                    titulo={resena.disco}
                    detalle={`${resena.anio} · ${resena.pais}`}
                  />
                </li>
              ))}
            </ul>
          </BloqueInicio>
        )}

        {bandas.length > 0 && (
          <BloqueInicio
            titulo="Bandas"
            enlace={{ href: "/bandas", texto: "Ver todas" }}
            className={ANCHO_BLOQUE}
          >
            <ul className={GRILLA_MINIATURAS}>
              {bandas.map((banda) => (
                <li key={banda.id}>
                  <MiniaturaInicio
                    href={`/bandas/${banda.id}`}
                    imagenUrl={banda.imagenUrl}
                    forma="cuadrada"
                    titulo={banda.nombre}
                    detalle={`${banda.genero} · ${banda.pais}`}
                  />
                </li>
              ))}
            </ul>
          </BloqueInicio>
        )}

        {ilustradores.length > 0 && (
          <BloqueInicio
            titulo="Arte Ilustrado"
            enlace={{ href: "/ilustradores", texto: "Ver todos" }}
            className={ANCHO_BLOQUE}
          >
            <ul className={GRILLA_MINIATURAS}>
              {ilustradores.map((ilustrador) => (
                <li key={ilustrador.id}>
                  <MiniaturaInicio
                    href={`/ilustradores/${ilustrador.id}`}
                    imagenUrl={ilustrador.imagenUrl}
                    forma="cuadrada"
                    titulo={ilustrador.nombre}
                    detalle={ilustrador.pais}
                  />
                </li>
              ))}
            </ul>
          </BloqueInicio>
        )}

        {notas.length > 0 && (
          <BloqueInicio
            titulo="Notas recientes"
            enlace={{ href: "/notas", texto: "Ver todas" }}
            className={ANCHO_BLOQUE}
          >
            <ul className="flex flex-col gap-3">
              {notas.map((nota) => (
                <li key={nota.id}>
                  <FilaNota nota={nota} duenio={duenioDeNota(nota)} />
                </li>
              ))}
            </ul>
          </BloqueInicio>
        )}

        <BloqueInicio
          titulo="Sobre el zine"
          enlace={{ href: "/sobre", texto: "Leer más" }}
          className={ANCHO_BLOQUE}
        >
          <TextoProvisorio>
            <p className="text-sm leading-relaxed text-apagado">
              Dos o tres líneas que presenten el zine: quiénes lo hacen y qué escena cubre.
              Reemplazar por el texto definitivo.
            </p>
          </TextoProvisorio>
          <Link
            href="/contacto"
            className="mt-auto inline-flex min-h-11 items-center self-start text-xs uppercase tracking-[0.15em] text-apagado hover:text-texto"
          >
            Contacto
          </Link>
        </BloqueInicio>
      </div>
    </div>
  );
}
