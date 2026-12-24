"use client";

import { useEffect, useId, useState } from "react";
import { MenuPrincipal } from "./menu-principal";

export function MenuCelular() {
  const [abierto, setAbierto] = useState(false);
  const idPanel = useId();

  // Escape cierra el menú.
  useEffect(() => {
    if (!abierto) return;
    function alPresionarTecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") setAbierto(false);
    }
    document.addEventListener("keydown", alPresionarTecla);
    return () => document.removeEventListener("keydown", alPresionarTecla);
  }, [abierto]);

  return (
    <>
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={idPanel}
        onClick={() => setAbierto(!abierto)}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-linea-fuerte px-4 text-sm uppercase tracking-[0.15em]"
      >
        {abierto ? "Cerrar" : "Menú"}
        <span aria-hidden="true" className="text-acento">
          {abierto ? "×" : "≡"}
        </span>
      </button>
      <nav
        id={idPanel}
        aria-label="Menú principal"
        hidden={!abierto}
        className="absolute inset-x-0 top-full border-b border-linea bg-fondo px-4 py-3"
      >
        <MenuPrincipal alElegir={() => setAbierto(false)} />
      </nav>
    </>
  );
}
