import type { ReactNode } from "react";

// Marca bien visible para los textos que todavía no son los definitivos.
// Cuando se reemplace el texto, se saca este envoltorio.
export function TextoProvisorio({ children }: { children: ReactNode }) {
  return (
    <div className="border border-dashed border-acento/70 p-3">
      <p className="mb-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-acento-texto">
        Texto provisorio
      </p>
      {children}
    </div>
  );
}
