"use client";

import { useActionState, type FormEvent } from "react";
import { Boton } from "./boton";

type EstadoBorrar = { error?: string };

type Props = {
  id: string;
  // Acción del servidor que borra (verifica la sesión por su cuenta).
  accion: (estadoAnterior: EstadoBorrar, formulario: FormData) => Promise<EstadoBorrar>;
  textoBoton: string;
  mensajeConfirmacion: string;
};

export function BotonBorrar({ id, accion, textoBoton, mensajeConfirmacion }: Props) {
  const [estado, borrar, borrando] = useActionState(accion, {});

  function confirmar(evento: FormEvent<HTMLFormElement>) {
    if (!window.confirm(mensajeConfirmacion)) evento.preventDefault();
  }

  return (
    <form action={borrar} onSubmit={confirmar}>
      <input type="hidden" name="id" value={id} />
      <Boton type="submit" variante="peligro" disabled={borrando}>
        {borrando ? "Borrando…" : textoBoton}
      </Boton>
      {estado.error && <p role="alert" className="mt-1 text-sm font-semibold text-peligro">{estado.error}</p>}
    </form>
  );
}
