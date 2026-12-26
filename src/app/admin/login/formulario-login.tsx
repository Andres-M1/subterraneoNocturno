"use client";

import { useActionState } from "react";
import { Boton } from "@/components/admin/boton";
import { estiloCampo, estiloEtiqueta } from "@/components/admin/estilos-panel";
import { MensajeError } from "@/components/admin/piezas-panel";
import { iniciarSesion } from "./acciones";

export function FormularioLogin() {
  const [estado, enviar, enviando] = useActionState(iniciarSesion, {});

  return (
    <form action={enviar} className="flex flex-col gap-5">
      <label className={estiloEtiqueta}>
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
      <label className={estiloEtiqueta}>
        Contraseña
        <input
          name="clave"
          type="password"
          autoComplete="current-password"
          required
          className={estiloCampo}
        />
      </label>
      <MensajeError>{estado.error}</MensajeError>
      <Boton type="submit" variante="principal" disabled={enviando}>
        {enviando ? "Iniciando sesión…" : "Iniciar sesión"}
      </Boton>
    </form>
  );
}
