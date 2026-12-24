import { estiloEtiqueta } from "@/components/publico/estilos";
import { NumeroDestacado } from "@/components/publico/numero-destacado";
import { TarjetaNumero } from "@/components/publico/tarjeta-numero";
import { SeparadorMetal } from "@/components/publico/separador-metal";
import { TituloSeccion } from "@/components/publico/titulo-seccion";
import { obtenerNumerosPublicos } from "@/lib/numeros";
import { NOMBRE_SITIO } from "@/lib/sitio";

const CANTIDAD_ULTIMAS_EDICIONES = 4;

export default async function PaginaInicio() {
  const numeros = await obtenerNumerosPublicos();
  const [ultimoNumero, ...anteriores] = numeros;

  if (!ultimoNumero) {
    return (
      <section className="flex flex-col items-start gap-6">
        <p className={estiloEtiqueta}>Próximamente</p>
        <h1 className="font-titulo text-6xl uppercase leading-[0.9] break-words sm:text-7xl xl:text-8xl">
          {NOMBRE_SITIO}
        </h1>
        <div className="w-full max-w-md">
          <SeparadorMetal posicion="izquierda" />
        </div>
        <p className="max-w-prose leading-relaxed text-apagado">
          Todavía no hay ediciones publicadas. Volvé pronto.
        </p>
      </section>
    );
  }

  const ultimasEdiciones = anteriores.slice(0, CANTIDAD_ULTIMAS_EDICIONES);

  return (
    <div className="flex flex-col gap-14">
      <NumeroDestacado numero={ultimoNumero} />
      <SeparadorMetal />

      {ultimasEdiciones.length > 0 && (
        <section className="flex flex-col gap-8">
          <TituloSeccion
            titulo="Últimas ediciones"
            enlace={{ href: "/numeros", texto: "Ver todas" }}
          />
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
            {ultimasEdiciones.map((numero) => (
              <li key={numero.id}>
                <TarjetaNumero numero={numero} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
