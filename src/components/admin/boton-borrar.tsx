"use client";

import { useActionState, type FormEvent } from "react";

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
      <button
        type="submit"
        disabled={borrando}
        className="min-h-11 cursor-pointer px-2 text-peligro underline disabled:cursor-wait disabled:opacity-60"
      >
        {borrando ? "Borrando…" : textoBoton}
      </button>
      {estado.error && <p role="alert" className="text-peligro">{estado.error}</p>}
    </form>
  );
}
