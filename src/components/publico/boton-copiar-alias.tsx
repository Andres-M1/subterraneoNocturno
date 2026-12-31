"use client";

import { useRef, useState } from "react";
import { estiloBotonSecundario } from "./estilos";

type Resultado = "copiado" | "error" | null;

// El alias (o CBU/CVU) y su botón. Si no se puede copiar, queda seleccionado
// para copiarlo a mano; un toque sobre el texto también lo selecciona entero.
export function BotonCopiarAlias({ alias, children }: { alias: string; children?: React.ReactNode }) {
  const [resultado, setResultado] = useState<Resultado>(null);
  const textoAlias = useRef<HTMLParagraphElement>(null);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(alias);
      setResultado("copiado");
    } catch {
      if (textoAlias.current) window.getSelection()?.selectAllChildren(textoAlias.current);
      setResultado("error");
    }
  }

  return (
    <>
      <p ref={textoAlias} translate="no" className="font-bold break-all text-texto select-all">
        {alias}
      </p>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={copiar} className={`${estiloBotonSecundario} cursor-pointer`}>
          Copiar alias
        </button>
        <span aria-live="polite" className="text-sm font-semibold text-acento-texto">
          {resultado === "copiado" && "Copiado"}
          {resultado === "error" && "No se pudo copiar: seleccioná el alias y copialo a mano."}
        </span>
      </div>
    </>
  );
}
