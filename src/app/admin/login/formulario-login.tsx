"use client";

import { type MouseEvent, useActionState, useLayoutEffect, useRef, useState } from "react";
import { Boton } from "@/components/admin/boton";
import { estiloCampo, estiloEtiqueta } from "@/components/admin/estilos-panel";
import { MensajeError } from "@/components/admin/piezas-panel";
import { iniciarSesion } from "./acciones";

// Hace andar el ojito apenas se ve, sin esperar a que cargue React (con mala
// señal pueden ser varios segundos). El estado queda anotado en el botón
// (data-visible): al cargar, el componente lo toma de ahí, pone data-listo y
// este código deja de actuar. stopPropagation: que React no cuente también el
// mismo toque.
const OJITO_ANTES_DE_CARGAR = `(function () {
  var clave = document.getElementById("clave");
  var ojito = document.getElementById("ojito");
  if (!clave || !ojito) return;
  function cargado() { return ojito.hasAttribute("data-listo"); }
  function mostrar(visible) {
    clave.type = visible ? "text" : "password";
    ojito.setAttribute("aria-label", visible ? "Ocultar contraseña" : "Mostrar contraseña");
    ojito.setAttribute("data-visible", String(visible));
  }
  ojito.addEventListener("mousedown", function (evento) { evento.preventDefault(); });
  ojito.addEventListener("click", function (evento) {
    if (cargado()) return;
    evento.stopPropagation();
    var inicio = clave.selectionStart, fin = clave.selectionEnd;
    mostrar(ojito.getAttribute("data-visible") !== "true");
    requestAnimationFrame(function () {
      if (document.activeElement === clave) clave.setSelectionRange(inicio, fin);
    });
  });
  clave.form.addEventListener("submit", function () { if (!cargado()) mostrar(false); });
})()`;

export function FormularioLogin() {
  const [estado, enviar, enviando] = useActionState(iniciarSesion, {});
  const [claveVisible, setClaveVisible] = useState(false);
  const campoClave = useRef<HTMLInputElement>(null);
  const botonOjito = useRef<HTMLButtonElement>(null);

  // Toma lo que se haya tocado antes de cargar. Es "layout" para que ocurra
  // antes de que se pueda tocar de nuevo.
  useLayoutEffect(() => {
    const boton = botonOjito.current;
    if (!boton) return;
    setClaveVisible(boton.dataset.visible === "true");
    boton.dataset.listo = "";
  }, []);

  function alternarClave() {
    const campo = campoClave.current;
    if (!campo) return;
    const { selectionStart, selectionEnd } = campo;
    setClaveVisible((visible) => !visible);
    // El navegador lleva el cursor al principio al cambiar el tipo de campo: se
    // devuelve a su lugar en el cuadro siguiente (antes no tiene efecto).
    requestAnimationFrame(() => {
      if (document.activeElement === campo) campo.setSelectionRange(selectionStart, selectionEnd);
    });
  }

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
            ref={campoClave}
            id="clave"
            // El script de abajo puede haberlo cambiado antes de cargar React.
            suppressHydrationWarning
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
            ref={botonOjito}
            id="ojito"
            type="button"
            suppressHydrationWarning
            // Que el campo no pierda el foco ni se cierre el teclado del celular.
            onMouseDown={(evento: MouseEvent) => evento.preventDefault()}
            onClick={alternarClave}
            data-visible={claveVisible}
            aria-label={claveVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="group absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-sm text-apagado transition-colors hover:text-acento-texto"
          >
            <IconoOjo />
          </button>
          {/* Solo se ejecuta si viene en el HTML del servidor; al llegar
              navegando dentro del sitio, React ya está cargado. */}
          <script
            type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: OJITO_ANTES_DE_CARGAR }}
          />
        </div>
      </div>
      <MensajeError>{estado.error}</MensajeError>
      <Boton type="submit" variante="principal" disabled={enviando}>
        {enviando ? "Iniciando sesión…" : "Iniciar sesión"}
      </Boton>
    </form>
  );
}

// Ojo abierto (tocar para mostrar) o tachado (tocar para ocultar). La raya
// depende de data-visible del botón, así anda también antes de cargar React.
function IconoOjo() {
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
      <path d="M4 4l16 16" className="hidden group-data-[visible=true]:inline" />
    </svg>
  );
}
