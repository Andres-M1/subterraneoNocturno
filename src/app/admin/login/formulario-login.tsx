"use client";

import { useActionState, useState } from "react";
import { Boton } from "@/components/admin/boton";
import { estiloCampo, estiloEtiqueta } from "@/components/admin/estilos-panel";
import { MensajeError } from "@/components/admin/piezas-panel";
import { iniciarSesion } from "./acciones";

export function FormularioLogin() {
  const [estado, enviar, enviando] = useActionState(iniciarSesion, {});
  const [claveVisible, setClaveVisible] = useState(false);

  return (
    <form action={enviar} onSubmit={() => setClaveVisible(false)} className="flex flex-col gap-5">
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
      {/* El botón va fuera del <label>, para que el lector de pantalla no
          mezcle su texto con el nombre del campo. */}
      <div className={estiloEtiqueta}>
        <label htmlFor="clave">Contraseña</label>
        <div className="relative">
          <input
            id="clave"
            name="clave"
            type={claveVisible ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            // Edge trae su propio ojito: se oculta para que no haya dos.
            className={`${estiloCampo} pr-12 [&::-ms-reveal]:hidden`}
          />
          <button
            type="button"
            onClick={() => setClaveVisible(!claveVisible)}
            aria-label={claveVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-sm text-apagado transition-colors hover:text-acento-texto"
          >
            <IconoOjo tachado={claveVisible} />
          </button>
        </div>
      </div>
      <MensajeError>{estado.error}</MensajeError>
      <Boton type="submit" variante="principal" disabled={enviando}>
        {enviando ? "Iniciando sesión…" : "Iniciar sesión"}
      </Boton>
    </form>
  );
}

// Ojo abierto (tocar para mostrar) o tachado (tocar para ocultar).
function IconoOjo({ tachado }: { tachado: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
      {tachado && <path d="M4 4l16 16" />}
    </svg>
  );
}
