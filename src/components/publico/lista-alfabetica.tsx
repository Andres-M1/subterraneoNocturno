"use client";

import { useId, useState, type ReactNode } from "react";
import { agruparPorLetra, normalizarNombreBanda } from "@/lib/nombres-bandas";
import { estiloBotonSecundario, estiloTarjeta } from "./estilos";

// Lista A-Z con buscador e índice de letras. La usan Bandas e Ilustradores.
type Props<T extends { id: string; nombre: string }> = {
  elementos: T[];
  // Texto donde se busca, por ejemplo nombre, género y país.
  textoParaBuscar: (elemento: T) => string;
  placeholderBusqueda: string;
  palabraSingular: string;
  palabraPlural: string;
  mensajeSinResultados: string;
  tarjeta: (elemento: T) => ReactNode;
};

// Id del grupo para los saltos del índice ("#" no sirve en un id).
const idDeGrupo = (letra: string) => `letra-${letra === "#" ? "simbolos" : letra}`;

export function ListaAlfabetica<T extends { id: string; nombre: string }>({
  elementos,
  textoParaBuscar,
  placeholderBusqueda,
  palabraSingular,
  palabraPlural,
  mensajeSinResultados,
  tarjeta,
}: Props<T>) {
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const idBusqueda = useId();

  // Busca sin distinguir mayúsculas ni tildes.
  const busqueda = normalizarNombreBanda(textoBusqueda);
  const filtrados = busqueda
    ? elementos.filter((elemento) =>
        normalizarNombreBanda(textoParaBuscar(elemento)).includes(busqueda),
      )
    : elementos;
  const grupos = agruparPorLetra(filtrados);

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
          placeholder={placeholderBusqueda}
          maxLength={100}
          className="min-h-12 w-full rounded-sm border border-linea-fuerte bg-superficie-alta px-3 text-base text-texto placeholder:text-apagado hover:border-apagado"
        />
      </search>

      <p aria-live="polite" className="text-sm text-apagado">
        {busqueda
          ? `${filtrados.length} de ${elementos.length} ${palabraPlural}`
          : `${elementos.length} ${elementos.length === 1 ? palabraSingular : palabraPlural}`}
      </p>

      {grupos.length > 0 ? (
        <>
          {/* Índice de letras: solo las que tienen elementos. */}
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

          {grupos.map(([letra, elementosDelGrupo]) => (
            <section
              key={letra}
              id={idDeGrupo(letra)}
              aria-labelledby={`${idDeGrupo(letra)}-titulo`}
              className="flex scroll-mt-24 flex-col gap-4"
            >
              <h2
                id={`${idDeGrupo(letra)}-titulo`}
                className="flex items-center gap-3 font-titulo text-3xl text-acento-letra"
              >
                {letra}
                <span aria-hidden="true" className="h-px flex-1 bg-linear-to-r from-linea-fuerte to-transparent" />
              </h2>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
                {elementosDelGrupo.map((elemento) => (
                  <li key={elemento.id}>{tarjeta(elemento)}</li>
                ))}
              </ul>
            </section>
          ))}
        </>
      ) : (
        <div className={`${estiloTarjeta} flex flex-col items-start gap-4 p-6`}>
          <p>{mensajeSinResultados}</p>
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
