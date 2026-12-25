"use client";

import type { IlustradorEnLista } from "@/lib/ilustradores";
import { ListaAlfabetica } from "./lista-alfabetica";
import { TarjetaIlustrador } from "./tarjeta-ilustrador";

type Props = { ilustradores: IlustradorEnLista[] };

export function ListaIlustradores({ ilustradores }: Props) {
  return (
    <ListaAlfabetica
      elementos={ilustradores}
      textoParaBuscar={(ilustrador) => `${ilustrador.nombre} ${ilustrador.pais}`}
      placeholderBusqueda="Nombre o país"
      palabraSingular="ilustrador"
      palabraPlural="ilustradores"
      mensajeSinResultados="No hay ilustradores que coincidan con la búsqueda."
      tarjeta={(ilustrador) => <TarjetaIlustrador ilustrador={ilustrador} />}
    />
  );
}
