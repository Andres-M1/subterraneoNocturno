"use client";

import { useActionState } from "react";
import { iniciarSesion } from "./acciones";

const estiloCampo =
  "min-h-11 rounded border border-texto/40 bg-transparent px-3 text-base";

export function FormularioLogin() {
  const [estado, enviar, enviando] = useActionState(iniciarSesion, {});

  return (
    <form action={enviar} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        Usuario
        <input
          name="usuario"
          autoComplete="username"
          autoCapitalize="none"
          defaultValue={estado.usuario}
          maxLength={100}
          required
          className={estiloCampo}
        />
      </label>
      <label className="flex flex-col gap-1">
        Contraseña
        <input
          name="clave"
          type="password"
          autoComplete="current-password"
          required
          className={estiloCampo}
        />
      </label>
      <p role="alert" className="text-peligro">{estado.error}</p>
      <button
        type="submit"
        className="min-h-11 cursor-pointer rounded bg-acento px-4 font-medium text-fondo"
      >
        {enviando ? "Iniciando sesión…" : "Iniciar sesión"}
      </button>
    </form>
  );
}
