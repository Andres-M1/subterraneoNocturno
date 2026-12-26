"use client";

import { useActionState } from "react";
import type { EstadoAccionNoticia } from "@/app/admin/(panel)/noticias/acciones";
import { Boton } from "./boton";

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
      <Boton type="submit" disabled={cambiando} className="sm:w-56">
        {cambiando ? "Guardando…" : destacada ? "Dejar de destacar" : "Destacar en el inicio"}
      </Boton>
      {estado.error && <p role="alert" className="mt-1 text-sm font-semibold text-peligro">{estado.error}</p>}
    </form>
  );
}
