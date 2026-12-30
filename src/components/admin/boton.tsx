import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

// Botón único del panel. Tres variantes:
// - "principal": color de acento sólido (Guardar, Agregar).
// - "secundario": solo borde del color de acento (Editar, Cancelar, Cambiar, Subir, Bajar…).
// - "peligro": borde del color de peligro (Borrar, Quitar): rojo, ámbar o rosa según el tema.
// Deshabilitado (mientras guarda o sube) se ve apagado y no responde.
export type VarianteBoton = "principal" | "secundario" | "peligro";

const baseBoton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm px-4 text-sm font-bold tracking-wide transition select-none active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 aria-disabled:pointer-events-none aria-disabled:opacity-50";

const ESTILO_POR_VARIANTE: Record<VarianteBoton, string> = {
  principal:
    "border border-acento bg-acento text-sobre-acento shadow-boton hover:bg-acento-hover hover:brightness-(--tema-brillo-hover) active:brightness-95 disabled:hover:bg-acento disabled:hover:brightness-100",
  secundario:
    "border border-acento/70 bg-fondo/40 text-texto hover:border-acento hover:bg-acento/10 hover:text-acento-texto active:bg-acento/20 disabled:hover:border-acento/70 disabled:hover:bg-fondo/40 disabled:hover:text-texto",
  peligro:
    "border border-peligro/80 bg-fondo/40 text-peligro hover:border-peligro hover:bg-peligro/10 active:bg-peligro/20 disabled:hover:bg-fondo/40",
};

// Para elementos que no son <button> ni <Link> (por ejemplo, el <label> de "Cambiar").
export function estiloBoton(variante: VarianteBoton = "secundario") {
  return `${baseBoton} ${ESTILO_POR_VARIANTE[variante]}`;
}

type PropsBoton = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: VarianteBoton };

export function Boton({ variante = "secundario", className = "", type = "button", ...resto }: PropsBoton) {
  return <button type={type} className={`${estiloBoton(variante)} ${className}`} {...resto} />;
}

type PropsBotonLink = ComponentProps<typeof Link> & { variante?: VarianteBoton };

// Un link que se ve como botón (Editar, Agregar, Volver…).
export function BotonLink({ variante = "secundario", className = "", ...resto }: PropsBotonLink) {
  return <Link className={`${estiloBoton(variante)} ${className}`} {...resto} />;
}
