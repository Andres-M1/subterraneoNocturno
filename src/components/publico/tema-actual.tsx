"use client";

import { createContext, type ReactNode, useContext } from "react";
import type { Tema } from "@/lib/validaciones";

// El tema lo lee el servidor (layout raíz) y acá se comparte con el logo,
// que también se usa adentro de los menús del navegador.
const ContextoTema = createContext<Tema>("turquesa");

export function ProveedorTema({ tema, children }: { tema: Tema; children: ReactNode }) {
  return <ContextoTema value={tema}>{children}</ContextoTema>;
}

export function useTema() {
  return useContext(ContextoTema);
}
