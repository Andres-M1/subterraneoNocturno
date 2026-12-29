"use client";

import { useState } from "react";
import { Boton } from "./boton";

type Resultado = "copiado" | "error" | null;

// Por si "Responder" no abre nada (la computadora no tiene programa de correo).
export function BotonCopiarMail({ email }: { email: string }) {
  const [resultado, setResultado] = useState<Resultado>(null);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(email);
      setResultado("copiado");
    } catch {
      setResultado("error");
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Boton onClick={copiar}>Copiar mail</Boton>
      <span aria-live="polite" className="text-sm font-semibold text-acento-texto">
        {resultado === "copiado" && "¡Copiado!"}
        {resultado === "error" && (
          <span className="text-peligro">No se pudo copiar: seleccioná el mail y copialo a mano.</span>
        )}
      </span>
    </span>
  );
}
