"use client";

import { useActionState } from "react";
import type { EstadoAccionMensaje } from "@/app/admin/(panel)/mensajes/acciones";
import { Boton } from "./boton";

type Props = {
  id: string;
  // Acción del servidor que guarda el cambio (verifica la sesión por su cuenta).
  accion: (estadoAnterior: EstadoAccionMensaje, formulario: FormData) => Promise<EstadoAccionMensaje>;
};

export function BotonNoLeido({ id, accion }: Props) {
  const [estado, cambiar, cambiando] = useActionState(accion, {});

  return (
    <form action={cambiar}>
      <input type="hidden" name="id" value={id} />
      <Boton type="submit" disabled={cambiando}>
        {cambiando ? "Guardando…" : "Marcar como no leído"}
      </Boton>
      {estado.error && <p role="alert" className="mt-1 text-sm font-semibold text-peligro">{estado.error}</p>}
    </form>
  );
}
