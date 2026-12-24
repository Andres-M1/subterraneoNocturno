"use client";

import { useId, useMemo, useState } from "react";
import { anioDePublicacion } from "@/lib/fechas";
import type { NumeroPublico } from "@/lib/numeros";
import { estiloBotonSecundario, estiloTarjeta } from "./estilos";
import { TarjetaNumero } from "./tarjeta-numero";

type Props = { numeros: NumeroPublico[] };

const TODOS_LOS_ANIOS = "";

// Minúsculas y sin tildes, para que "Dio" encuentre "dío" y al revés.
function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

function coincideConLaBusqueda(numero: NumeroPublico, busqueda: string) {
  if (!busqueda) return true;
  // "12" o "#12" busca ese número exacto (no el 1 ni el 112),
  // además de buscarlo en el título y la descripción.
  const numeroBuscado = /^#?(\d+)$/.exec(busqueda)?.[1];
  if (numeroBuscado && Number(numeroBuscado) === numero.numero) return true;
  return normalizar(`${numero.titulo} ${numero.descripcion}`).includes(busqueda);
}

export function BuscadorEdiciones({ numeros }: Props) {
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const [anioElegido, setAnioElegido] = useState(TODOS_LOS_ANIOS);
  const idBusqueda = useId();
  const idAnio = useId();

  // Los años salen de los números cargados, del más nuevo al más viejo.
  const anios = useMemo(
    () =>
      [...new Set(numeros.map((numero) => anioDePublicacion(numero.fecha)))].sort(
        (a, b) => b - a,
      ),
    [numeros],
  );

  const busqueda = normalizar(textoBusqueda);
  const numerosFiltrados = numeros.filter(
    (numero) =>
      (anioElegido === TODOS_LOS_ANIOS ||
        anioDePublicacion(numero.fecha) === Number(anioElegido)) &&
      coincideConLaBusqueda(numero, busqueda),
  );
  const hayFiltros = busqueda !== "" || anioElegido !== TODOS_LOS_ANIOS;

  function limpiarBusqueda() {
    setTextoBusqueda("");
    setAnioElegido(TODOS_LOS_ANIOS);
  }

  const estiloCampo =
    "min-h-12 w-full rounded-sm border border-linea-fuerte bg-superficie-alta px-3 text-base text-texto placeholder:text-apagado hover:border-apagado";

  return (
    <div className="flex flex-col gap-8">
      <search className={`${estiloTarjeta} grid gap-4 p-4 sm:grid-cols-[1fr_12rem] sm:p-5`}>
        <div className="flex flex-col gap-2">
          <label htmlFor={idBusqueda} className="text-xs uppercase tracking-[0.2em] text-apagado">
            Buscar
          </label>
          <input
            id={idBusqueda}
            type="search"
            value={textoBusqueda}
            onChange={(evento) => setTextoBusqueda(evento.target.value)}
            placeholder="Título, número o descripción"
            maxLength={100}
            className={estiloCampo}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={idAnio} className="text-xs uppercase tracking-[0.2em] text-apagado">
            Año
          </label>
          <select
            id={idAnio}
            value={anioElegido}
            onChange={(evento) => setAnioElegido(evento.target.value)}
            className={estiloCampo}
          >
            <option value={TODOS_LOS_ANIOS}>Todos los años</option>
            {anios.map((anio) => (
              <option key={anio} value={anio}>
                {anio}
              </option>
            ))}
          </select>
        </div>
      </search>

      {/* Se anuncia a los lectores de pantalla cuando cambia la cantidad. */}
      <p aria-live="polite" className="text-sm text-apagado">
        {hayFiltros
          ? `${numerosFiltrados.length} de ${numeros.length} ediciones`
          : `${numeros.length} ${numeros.length === 1 ? "edición" : "ediciones"}`}
      </p>

      {numerosFiltrados.length > 0 ? (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
          {numerosFiltrados.map((numero) => (
            <li key={numero.id}>
              <TarjetaNumero numero={numero} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={`${estiloTarjeta} flex flex-col items-start gap-4 p-6`}>
          <p>No hay ediciones que coincidan con la búsqueda.</p>
          <button
            type="button"
            onClick={limpiarBusqueda}
            className={`${estiloBotonSecundario} cursor-pointer`}
          >
            Limpiar búsqueda
          </button>
        </div>
      )}
    </div>
  );
}
