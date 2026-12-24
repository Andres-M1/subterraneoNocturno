"use client";

import { useActionState, type FormEvent } from "react";
import { borrarNumero } from "@/app/admin/acciones";

type Props = { id: string; numero: number; titulo: string };

export function BotonBorrar({ id, numero, titulo }: Props) {
  const [estado, borrar, borrando] = useActionState(borrarNumero, {});

  function confirmar(evento: FormEvent<HTMLFormElement>) {
    const confirmado = window.confirm(
      `¿Borrar el número ${numero} «${titulo}»? Se borran sus datos y su portada de la web. Los archivos de Google Drive y FlipHTML5 no se tocan. No se puede deshacer.`,
    );
    if (!confirmado) evento.preventDefault();
  }

  return (
    <form action={borrar} onSubmit={confirmar}>
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={borrando}
        className="min-h-11 cursor-pointer px-2 text-red-400 underline disabled:cursor-wait disabled:opacity-60"
      >
        {borrando ? "Borrando…" : `Borrar número ${numero}`}
      </button>
      {estado.error && <p role="alert">{estado.error}</p>}
    </form>
  );
}
