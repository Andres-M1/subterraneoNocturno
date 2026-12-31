"use server";

import { obtenerIp, registrarIntento } from "@/lib/limite-login";
import {
  CLAVE_LIMITE_DIARIO_CONTACTO,
  claveLimiteContacto,
  guardarMensaje,
  MAXIMO_MENSAJES_POR_DIA,
  MAXIMO_MENSAJES_POR_VISITANTE,
  VENTANA_DIARIA_MILISEGUNDOS,
  VENTANA_MENSAJES_MILISEGUNDOS,
} from "@/lib/mensajes";
import {
  esquemaMensaje,
  LARGO_MAXIMO_EMAIL,
  LARGO_MAXIMO_MENSAJE,
  LARGO_MAXIMO_NOMBRE_CONTACTO,
  LARGO_MAXIMO_PAIS_CONTACTO,
} from "@/lib/validaciones";

export type CampoContacto = "nombre" | "apellido" | "pais" | "email" | "texto";

export type EstadoContacto = {
  enviado?: boolean;
  error?: string;
  // Campo a corregir, para marcarlo y llevar el foco ahí.
  campo?: CampoContacto;
};

// Qué corregir en cada campo.
const MENSAJE_POR_CAMPO: Record<CampoContacto, string> = {
  nombre: `Revisá tu nombre: tiene que estar completo, en una sola línea y con hasta ${LARGO_MAXIMO_NOMBRE_CONTACTO} caracteres.`,
  apellido: `Revisá tu apellido: tiene que estar completo, en una sola línea y con hasta ${LARGO_MAXIMO_NOMBRE_CONTACTO} caracteres.`,
  pais: `Revisá el país: tiene que estar completo, en una sola línea y con hasta ${LARGO_MAXIMO_PAIS_CONTACTO} caracteres.`,
  email: `Revisá tu mail: tiene que ser una dirección completa, como nombre@ejemplo.com (hasta ${LARGO_MAXIMO_EMAIL} caracteres).`,
  texto: `Revisá el mensaje: no puede estar vacío y puede tener hasta ${LARGO_MAXIMO_MENSAJE} caracteres.`,
};

function esCampoContacto(campo: unknown): campo is CampoContacto {
  return typeof campo === "string" && campo in MENSAJE_POR_CAMPO;
}

export async function enviarMensaje(
  _estadoAnterior: EstadoContacto,
  formulario: FormData,
): Promise<EstadoContacto> {
  // Campo trampa: una persona no lo ve, un bot suele completarlo. Se le
  // responde "enviado" para que no se entere, pero no se guarda nada.
  const trampa = formulario.get("sitio_web");
  if (typeof trampa === "string" && trampa !== "") return { enviado: true };

  const datos = esquemaMensaje.safeParse({
    nombre: formulario.get("nombre"),
    apellido: formulario.get("apellido"),
    pais: formulario.get("pais"),
    email: formulario.get("email"),
    texto: formulario.get("texto"),
  });
  if (!datos.success) {
    const campo = datos.error.issues[0]?.path[0];
    if (esCampoContacto(campo)) return { error: MENSAJE_POR_CAMPO[campo], campo };
    return { error: "Revisá los datos: falta completar algo." };
  }

  try {
    // Solo cuentan los envíos válidos, así un error de tipeo no gasta intentos.
    const ip = await obtenerIp();
    const dentroDelLimite = await registrarIntento(
      claveLimiteContacto(ip),
      MAXIMO_MENSAJES_POR_VISITANTE,
      VENTANA_MENSAJES_MILISEGUNDOS,
    );
    if (!dentroDelLimite) {
      return {
        error:
          "Ya nos mandaste varios mensajes en poco tiempo. ¡Gracias! Probá de nuevo más tarde: lo que escribiste sigue acá.",
      };
    }

    // Va después del límite por visitante: lo que ese límite rechaza no gasta
    // el tope general.
    const dentroDelTopeDiario = await registrarIntento(
      CLAVE_LIMITE_DIARIO_CONTACTO,
      MAXIMO_MENSAJES_POR_DIA,
      VENTANA_DIARIA_MILISEGUNDOS,
    );
    if (!dentroDelTopeDiario) {
      return {
        error:
          "Hoy recibimos muchos mensajes y no podemos tomar más por acá. Escribinos por Instagram o probá mañana: lo que escribiste sigue acá.",
      };
    }

    await guardarMensaje(datos.data);
    // Acá se sumará el aviso por mail, después de guardar.
  } catch (error) {
    // El detalle queda solo en los registros del servidor.
    console.error("Error al guardar un mensaje de contacto:", error);
    return { error: "No pudimos enviar tu mensaje. Probá de nuevo en un rato: lo que escribiste sigue acá." };
  }

  return { enviado: true };
}
