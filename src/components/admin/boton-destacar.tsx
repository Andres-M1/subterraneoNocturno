"use client";

import { useActionState } from "react";
import type { EstadoAccionNoticia } from "@/app/admin/(panel)/noticias/acciones";

type Props = {
  id: string;
  destacada: boolean;
  // Acción del servidor que guarda el valor nuevo (verifica la sesión por su cuenta).
  accion: (estadoAnterior: EstadoAccionNoticia, formulario: FormData) => Promise<EstadoAccionNoticia>;
};

// Destaca una noticia en el inicio o la saca, desde la lista del panel.
export function BotonDestacar({ id, destacada, accion }: Props) {
  const [estado, cambiar, cambiando] = useActionState(accion, {});

  return (
    <form action={cambiar}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="destacada" value={destacada ? "no" : "si"} />
      <button
        type="submit"
        disabled={cambiando}
        className="min-h-11 cursor-pointer px-2 underline disabled:cursor-wait disabled:opacity-60"
      >
        {cambiando ? "Guardando…" : destacada ? "Dejar de destacar" : "Destacar en el inicio"}
      </button>
      {estado.error && <p role="alert" className="text-peligro">{estado.error}</p>}
    </form>
  );
}
