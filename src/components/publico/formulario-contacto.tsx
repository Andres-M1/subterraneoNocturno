"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { type CampoContacto, type EstadoContacto, enviarMensaje } from "@/app/(publico)/contacto/acciones";
import {
  LARGO_MAXIMO_EMAIL,
  LARGO_MAXIMO_MENSAJE,
  LARGO_MAXIMO_NOMBRE_CONTACTO,
  LARGO_MAXIMO_PAIS_CONTACTO,
} from "@/lib/validaciones";
import { estiloBotonPrincipal, estiloTarjeta } from "./estilos";

const estiloEtiqueta = "flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-apagado";
const estiloCampo =
  "min-h-12 w-full rounded-sm border border-linea-fuerte bg-superficie-alta px-3 text-base normal-case tracking-normal text-texto transition-colors hover:border-apagado focus:border-acento aria-invalid:border-peligro";

const CAMPOS_VACIOS: Record<CampoContacto, string> = {
  nombre: "",
  apellido: "",
  pais: "",
  email: "",
  texto: "",
};

// Si se corta la conexión, la acción falla sin respuesta: se muestra un
// aviso en vez de la página de error, así no se pierde lo escrito.
async function enviarSinPerderLoEscrito(estadoAnterior: EstadoContacto, datos: FormData) {
  try {
    return await enviarMensaje(estadoAnterior, datos);
  } catch {
    return { error: "No pudimos enviar tu mensaje. Revisá tu conexión y probá de nuevo: lo que escribiste sigue acá." };
  }
}

export function FormularioContacto() {
  const [estado, enviar, enviando] = useActionState(enviarSinPerderLoEscrito, {});
  // Lo escrito vive acá: si el envío falla, no se pierde nada.
  const [valores, setValores] = useState(CAMPOS_VACIOS);
  // Evita que un doble clic mande el mensaje dos veces antes de que el botón
  // llegue a deshabilitarse.
  const enviandoAhora = useRef(false);
  const refFormulario = useRef<HTMLFormElement>(null);
  const refAvisoEnviado = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    enviandoAhora.current = false;
    if (estado.enviado) {
      setValores(CAMPOS_VACIOS);
      refAvisoEnviado.current?.focus();
    } else if (estado.campo) {
      refFormulario.current?.querySelector<HTMLElement>(`[name="${estado.campo}"]`)?.focus();
    }
  }, [estado]);

  function cambiar(campo: CampoContacto, valor: string) {
    setValores((anteriores) => ({ ...anteriores, [campo]: valor }));
  }

  function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviandoAhora.current) return;
    enviandoAhora.current = true;
    const datos = new FormData(evento.currentTarget);
    startTransition(() => enviar(datos));
  }

  const propsCampo = (campo: CampoContacto) => ({
    name: campo,
    value: valores[campo],
    onChange: (evento: { target: { value: string } }) => cambiar(campo, evento.target.value),
    required: true,
    "aria-invalid": estado.campo === campo || undefined,
    className: estiloCampo,
  });

  const caracteresRestantes = LARGO_MAXIMO_MENSAJE - valores.texto.length;

  return (
    <form
      ref={refFormulario}
      onSubmit={alEnviar}
      className={`${estiloTarjeta} relative flex flex-col gap-5 p-4 sm:p-6`}
    >
      {estado.enviado && (
        <p
          ref={refAvisoEnviado}
          tabIndex={-1}
          role="status"
          className="rounded-sm border border-acento/70 border-l-4 border-l-acento bg-acento/10 p-4 font-bold text-texto outline-none"
        >
          ¡Listo! Recibimos tu mensaje. Te vamos a responder por mail.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={estiloEtiqueta}>
          Nombre
          <input {...propsCampo("nombre")} autoComplete="given-name" maxLength={LARGO_MAXIMO_NOMBRE_CONTACTO} />
        </label>
        <label className={estiloEtiqueta}>
          Apellido
          <input {...propsCampo("apellido")} autoComplete="family-name" maxLength={LARGO_MAXIMO_NOMBRE_CONTACTO} />
        </label>
        <label className={estiloEtiqueta}>
          País
          <input {...propsCampo("pais")} autoComplete="country-name" maxLength={LARGO_MAXIMO_PAIS_CONTACTO} />
        </label>
        <label className={estiloEtiqueta}>
          Mail
          <input
            {...propsCampo("email")}
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={LARGO_MAXIMO_EMAIL}
          />
        </label>
      </div>

      <label className={estiloEtiqueta}>
        Mensaje
        <textarea
          {...propsCampo("texto")}
          rows={8}
          maxLength={LARGO_MAXIMO_MENSAJE}
          aria-describedby="contador-mensaje"
          className={`${estiloCampo} py-2 leading-relaxed`}
        />
      </label>
      <p
        id="contador-mensaje"
        className={`-mt-3 self-end text-sm ${caracteresRestantes <= 100 ? "font-bold text-acento-texto" : "text-apagado"}`}
      >
        {valores.texto.length} / {LARGO_MAXIMO_MENSAJE}
      </p>

      {/* Campo trampa: fuera de la pantalla y fuera del orden del teclado.
          Una persona no lo ve; si llega completo, es un bot. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          No completes este campo
          <input name="sitio_web" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div role="alert" className="empty:absolute">
        {estado.error && (
          <p className="rounded-sm border border-peligro/70 border-l-4 bg-peligro/10 p-3 font-semibold text-peligro">
            {estado.error}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-apagado">Tus datos se usan solo para responderte.</p>
        <button type="submit" disabled={enviando} className={`${estiloBotonPrincipal} disabled:cursor-not-allowed disabled:opacity-60`}>
          {enviando ? "Enviando…" : "Enviar mensaje"}
        </button>
      </div>
    </form>
  );
}
