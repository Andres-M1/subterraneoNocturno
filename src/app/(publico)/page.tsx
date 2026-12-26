import { Suspense } from "react";
import { AgendaInicio } from "@/components/publico/agenda-inicio";
import { BloqueInicio } from "@/components/publico/bloque-inicio";
import { estiloEtiqueta } from "@/components/publico/estilos";
import { MiniaturasInicio } from "@/components/publico/miniatura-inicio";
import { FilaNota } from "@/components/publico/notas-relacionadas";
import { NumeroDestacado } from "@/components/publico/numero-destacado";
import { FilaNoticia } from "@/components/publico/tarjeta-noticia";
import { SeparadorMetal } from "@/components/publico/separador-metal";
import { TextoProvisorio } from "@/components/publico/texto-provisorio";
import { obtenerBandasRecientes } from "@/lib/bandas";
import { mesYAnio } from "@/lib/fechas";
import { obtenerIlustradoresRecientes } from "@/lib/ilustradores";
import { duenioDeNota, obtenerNotasRecientes } from "@/lib/notas";
import { elegirNoticiasInicio, obtenerNoticias } from "@/lib/noticias";
import { obtenerNumerosPublicos } from "@/lib/numeros";
import { obtenerResenas } from "@/lib/resenas";
import { NOMBRE_SITIO } from "@/lib/sitio";

const CANTIDAD_MINIATURAS = 4;
const CANTIDAD_NOTAS = 3;

// Cómo se estiran los bloques en su fila: arriba, el número ocupa el doble
// que la agenda; abajo, todos parecido. Con flex-wrap, los de la última fila
// se estiran para llenarla: si falta un bloque, no queda un hueco. Últimas
// ediciones y Sobre el zine van a todo el ancho: así no quedan al lado de
// bloques de otro alto.
const ANCHO_PROTAGONISTA = "flex-[2_1_34rem]";
const ANCHO_AGENDA = "flex-[1_1_19rem]";
const ANCHO_BLOQUE = "flex-[1_1_19rem]";
const ANCHO_COMPLETO = "basis-full";
// Notas recientes y Noticias destacadas: media fila cada una en computadora,
// con el mismo alto; en el celular, una debajo de la otra. Si falta una, la
// otra ocupa todo el ancho.
const ANCHO_MITAD = "lg:flex-1 lg:basis-0";

export default async function PaginaInicio() {
  const [numeros, resenas, bandas, ilustradores, notas, noticias] = await Promise.all([
    obtenerNumerosPublicos(),
    obtenerResenas(),
    obtenerBandasRecientes(CANTIDAD_MINIATURAS),
    obtenerIlustradoresRecientes(CANTIDAD_MINIATURAS),
    obtenerNotasRecientes(CANTIDAD_NOTAS),
    obtenerNoticias(),
  ]);
  const [ultimoNumero, ...anteriores] = numeros;
  const ultimasEdiciones = anteriores.slice(0, CANTIDAD_MINIATURAS);
  const ultimasResenas = resenas.slice(0, CANTIDAD_MINIATURAS);
  const noticiasInicio = elegirNoticiasInicio(noticias);

  return (
    <div className="flex flex-col gap-6">
      {/* Al lado del número, la agenda se estira a su alto y sus flyers lo llenan. */}
      <div className="flex flex-wrap gap-6">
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
            className={ANCHO_COMPLETO}
          >
            <MiniaturasInicio
              forma="portada"
              elementos={ultimasEdiciones.map((numero) => ({
                id: numero.id,
                href: `/numeros/${numero.id}`,
                imagenUrl: numero.portadaUrl,
                etiqueta: `#${numero.numero}`,
                titulo: numero.titulo,
                detalle: mesYAnio(numero.fecha),
              }))}
            />
          </BloqueInicio>
        )}

        {ultimasResenas.length > 0 && (
          <BloqueInicio
            titulo="Reseñas"
            enlace={{ href: "/resenas", texto: "Ver todas" }}
            className={ANCHO_BLOQUE}
          >
            <MiniaturasInicio
              forma="cuadrada"
              elementos={ultimasResenas.map((resena) => ({
                id: resena.id,
                href: `/resenas/${resena.id}`,
                imagenUrl: resena.imagenUrl,
                etiqueta: resena.banda,
                titulo: resena.disco,
                detalle: `${resena.anio} · ${resena.pais}`,
              }))}
            />
          </BloqueInicio>
        )}

        {bandas.length > 0 && (
          <BloqueInicio
            titulo="Bandas"
            enlace={{ href: "/bandas", texto: "Ver todas" }}
            className={ANCHO_BLOQUE}
          >
            <MiniaturasInicio
              forma="cuadrada"
              elementos={bandas.map((banda) => ({
                id: banda.id,
                href: `/bandas/${banda.id}`,
                imagenUrl: banda.imagenUrl,
                titulo: banda.nombre,
                detalle: `${banda.genero} · ${banda.pais}`,
              }))}
            />
          </BloqueInicio>
        )}

        {ilustradores.length > 0 && (
          <BloqueInicio
            titulo="Arte Ilustrado"
            enlace={{ href: "/ilustradores", texto: "Ver todos" }}
            className={ANCHO_BLOQUE}
          >
            <MiniaturasInicio
              forma="cuadrada"
              elementos={ilustradores.map((ilustrador) => ({
                id: ilustrador.id,
                href: `/ilustradores/${ilustrador.id}`,
                imagenUrl: ilustrador.imagenUrl,
                titulo: ilustrador.nombre,
                detalle: ilustrador.pais,
              }))}
            />
          </BloqueInicio>
        )}

        {(notas.length > 0 || noticiasInicio.length > 0) && (
          <div className={`flex min-w-0 flex-col gap-6 lg:flex-row ${ANCHO_COMPLETO}`}>
            {notas.length > 0 && (
              <BloqueInicio
                titulo="Notas recientes"
                enlace={{ href: "/notas", texto: "Ver todas" }}
                className={ANCHO_MITAD}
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

            {noticiasInicio.length > 0 && (
              <BloqueInicio
                titulo="Noticias destacadas"
                enlace={{ href: "/noticias", texto: "Ver todas" }}
                className={ANCHO_MITAD}
              >
                <ul className="flex flex-col gap-3">
                  {noticiasInicio.map((noticia) => (
                    <li key={noticia.id}>
                      <FilaNoticia noticia={noticia} />
                    </li>
                  ))}
                </ul>
              </BloqueInicio>
            )}
          </div>
        )}

        <BloqueInicio
          titulo="Sobre el zine"
          enlace={{ href: "/sobre", texto: "Leer más" }}
          className={ANCHO_COMPLETO}
        >
          <TextoProvisorio>
            <p className="text-sm leading-relaxed text-apagado">
              Dos o tres líneas que presenten el zine: quiénes lo hacen y qué escena cubre.
              Reemplazar por el texto definitivo.
            </p>
          </TextoProvisorio>
        </BloqueInicio>
      </div>
    </div>
  );
}
