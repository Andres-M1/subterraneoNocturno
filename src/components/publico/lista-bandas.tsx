"use client";

import type { BandaEnLista } from "@/lib/bandas";
import { ListaAlfabetica } from "./lista-alfabetica";
import { TarjetaBanda } from "./tarjeta-banda";

type Props = { bandas: BandaEnLista[] };

export function ListaBandas({ bandas }: Props) {
  return (
    <ListaAlfabetica
      elementos={bandas}
      // Busca en nombre, género y país.
      textoParaBuscar={(banda) => `${banda.nombre} ${banda.genero} ${banda.pais}`}
      placeholderBusqueda="Nombre, género o país"
      palabraSingular="banda"
      palabraPlural="bandas"
      mensajeSinResultados="No hay bandas que coincidan con la búsqueda."
      tarjeta={(banda) => <TarjetaBanda banda={banda} />}
    />
  );
}
