"use client";

import { useId, useState } from "react";
import type { BandaEnLista } from "@/lib/bandas";
import { agruparPorLetra, normalizarNombreBanda } from "@/lib/nombres-bandas";
import { estiloBotonSecundario, estiloTarjeta } from "./estilos";
import { TarjetaBanda } from "./tarjeta-banda";

type Props = { bandas: BandaEnLista[] };

// Id del grupo para los saltos del índice ("#" no sirve en un id).
const idDeGrupo = (letra: string) => `letra-${letra === "#" ? "simbolos" : letra}`;

export function ListaBandas({ bandas }: Props) {
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const idBusqueda = useId();

  // Busca en nombre, género y país, sin distinguir mayúsculas ni tildes.
  const busqueda = normalizarNombreBanda(textoBusqueda);
  const filtradas = busqueda
    ? bandas.filter((banda) =>
        normalizarNombreBanda(`${banda.nombre} ${banda.genero} ${banda.pais}`).includes(busqueda),
      )
    : bandas;
  const grupos = agruparPorLetra(filtradas);

  return (
    <div className="flex flex-col gap-8">
      <search className={`${estiloTarjeta} flex flex-col gap-2 p-4 sm:p-5`}>
        <label htmlFor={idBusqueda} className="text-xs uppercase tracking-[0.2em] text-apagado">
          Buscar
        </label>
        <input
          id={idBusqueda}
          type="search"
          value={textoBusqueda}
          onChange={(evento) => setTextoBusqueda(evento.target.value)}
          placeholder="Nombre, género o país"
          maxLength={100}
          className="min-h-12 w-full rounded-sm border border-linea-fuerte bg-superficie-alta px-3 text-base text-texto placeholder:text-apagado hover:border-apagado"
        />
      </search>

      <p aria-live="polite" className="text-sm text-apagado">
        {busqueda
          ? `${filtradas.length} de ${bandas.length} bandas`
          : `${bandas.length} ${bandas.length === 1 ? "banda" : "bandas"}`}
      </p>

      {grupos.length > 0 ? (
        <>
          {/* Índice de letras: solo las que tienen bandas. */}
          <nav aria-label="Ir a una letra">
            <ul className="flex flex-wrap gap-1">
              {grupos.map(([letra]) => (
                <li key={letra}>
                  <a
                    href={`#${idDeGrupo(letra)}`}
                    className="inline-flex h-11 min-w-11 items-center justify-center rounded-sm border border-linea px-2 font-titulo text-lg hover:border-acento hover:text-acento-texto"
                  >
                    {letra}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {grupos.map(([letra, bandasDelGrupo]) => (
            <section
              key={letra}
              id={idDeGrupo(letra)}
              aria-labelledby={`${idDeGrupo(letra)}-titulo`}
              className="flex scroll-mt-24 flex-col gap-4"
            >
              <h2
                id={`${idDeGrupo(letra)}-titulo`}
                className="flex items-center gap-3 font-titulo text-3xl text-acento"
              >
                {letra}
                <span aria-hidden="true" className="h-px flex-1 bg-linear-to-r from-linea-fuerte to-transparent" />
              </h2>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
                {bandasDelGrupo.map((banda) => (
                  <li key={banda.id}>
                    <TarjetaBanda banda={banda} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      ) : (
        <div className={`${estiloTarjeta} flex flex-col items-start gap-4 p-6`}>
          <p>No hay bandas que coincidan con la búsqueda.</p>
          <button
            type="button"
            onClick={() => setTextoBusqueda("")}
            className={`${estiloBotonSecundario} cursor-pointer`}
          >
            Limpiar búsqueda
          </button>
        </div>
      )}
    </div>
  );
}
