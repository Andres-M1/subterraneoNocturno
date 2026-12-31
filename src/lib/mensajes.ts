import { db } from "@/lib/db";
import type { DatosMensaje } from "@/lib/validaciones";

// Mensajes del formulario de Contacto.

// Solo guarda en la base, con datos ya validados. El aviso por mail, cuando
// se sume, va en su propia función y se llama después de esta, desde la
// acción del formulario: así guardar no depende de que el mail salga.
export async function guardarMensaje(datos: DatosMensaje) {
  return db.mensaje.create({ data: datos });
}

export async function contarMensajesNoLeidos() {
  return db.mensaje.count({ where: { leido: false } });
}

// Límite de envíos por visitante. Comparte la tabla con el login, pero con
// otra clave: los envíos de Contacto nunca bloquean el login ni al revés.
export const MAXIMO_MENSAJES_POR_VISITANTE = 5;
export const VENTANA_MENSAJES_MILISEGUNDOS = 60 * 60 * 1000;

export function claveLimiteContacto(ip: string) {
  return `contacto:${ip}`;
}

// Tope general, entre todos los visitantes, para que no llenen la base. El día
// son 24 horas desde el primer mensaje que se cuenta.
export const MAXIMO_MENSAJES_POR_DIA = 100;
export const VENTANA_DIARIA_MILISEGUNDOS = 24 * 60 * 60 * 1000;
export const CLAVE_LIMITE_DIARIO_CONTACTO = "contacto:total";

// Comienzo del mensaje para la lista del panel, en una sola línea.
export function comienzoDelMensaje(texto: string, largo = 140) {
  const enUnaLinea = texto.replace(/\s+/g, " ").trim();
  return enUnaLinea.length > largo ? `${enUnaLinea.slice(0, largo).trimEnd()}…` : enUnaLinea;
}
