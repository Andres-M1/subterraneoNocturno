"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ETIQUETA_AGENDA } from "@/lib/agenda";
import { exigirAdmin } from "@/lib/auth";
import { borrarArchivos, verificarArchivoSubido } from "@/lib/blob";
import { db } from "@/lib/db";
import {
  esquemaIdNumero,
  esquemaRecital,
  LARGO_MAXIMO_CONTACTO_COMPROBANTE,
  LARGO_MAXIMO_TITULAR,
} from "@/lib/validaciones";

export type EstadoFormularioRecital = {
  error?: string;
  // El servidor rechazó el flyer y lo borró: el formulario tiene que volver a subirlo.
  imagenRechazada?: boolean;
};

const ERROR_GENERICO = "No se pudo guardar. Probá de nuevo en un rato.";

// Los ids son uuid, igual que los de los números.
const esquemaIdRecital = esquemaIdNumero;

export async function crearRecital(
  _estadoAnterior: EstadoFormularioRecital,
  formulario: FormData,
): Promise<EstadoFormularioRecital> {
  return guardarRecital(null, formulario);
}

export async function editarRecital(
  _estadoAnterior: EstadoFormularioRecital,
  formulario: FormData,
): Promise<EstadoFormularioRecital> {
  await exigirAdmin();
  const id = esquemaIdRecital.safeParse(formulario.get("id"));
  if (!id.success) return { error: ERROR_GENERICO };
  return guardarRecital(id.data, formulario);
}

async function guardarRecital(
  idRecital: string | null,
  formulario: FormData,
): Promise<EstadoFormularioRecital> {
  await exigirAdmin();

  const datos = esquemaRecital.safeParse({
    titulo: formulario.get("titulo"),
    fecha: formulario.get("fecha"),
    hora: formulario.get("hora") ?? "",
    lugar: formulario.get("lugar"),
    ciudad: formulario.get("ciudad"),
    flyerUrl: formulario.get("flyerUrl"),
    linkEntradas: formulario.get("linkEntradas") ?? "",
    aliasTransferencia: formulario.get("aliasTransferencia") ?? "",
    titularTransferencia: formulario.get("titularTransferencia") ?? "",
    contactoComprobante: formulario.get("contactoComprobante") ?? "",
  });
  if (!datos.success) {
    const camposConError = new Set(datos.error.issues.map((problema) => problema.path[0]));
    if (camposConError.has("linkEntradas")) {
      return {
        error:
          "Revisá el link de entradas: tiene que empezar con https://. Si no hay, dejalo vacío.",
      };
    }
    // Campos completos que no sirven sin el alias.
    const camposSinAlias = new Set(
      datos.error.issues
        .filter((problema) => problema.message === "faltaAlias")
        .map((problema) => problema.path[0]),
    );
    if (camposSinAlias.size > 1) {
      return {
        error:
          "Pusiste a nombre de quién está y a quién mandar el comprobante, pero falta el alias. Completalo o borrá esos dos datos.",
      };
    }
    if (camposSinAlias.has("titularTransferencia")) {
      return {
        error:
          "Pusiste a nombre de quién está, pero falta el alias. Completalo o borrá el nombre.",
      };
    }
    if (camposSinAlias.has("contactoComprobante")) {
      return {
        error:
          "Pusiste a quién mandar el comprobante, pero falta el alias. Completalo o borrá ese dato.",
      };
    }
    if (camposConError.has("aliasTransferencia")) {
      return {
        error:
          "Revisá el alias: tiene que tener entre 6 y 20 letras (sin tildes ni ñ), números, puntos o guiones. Si es un CBU o CVU, son 22 números seguidos, sin espacios.",
      };
    }
    if (camposConError.has("titularTransferencia")) {
      return {
        error: `El nombre de la persona que recibe la transferencia es muy largo: puede tener hasta ${LARGO_MAXIMO_TITULAR} letras.`,
      };
    }
    if (camposConError.has("contactoComprobante")) {
      return {
        error: `A quién mandar el comprobante es muy largo: puede tener hasta ${LARGO_MAXIMO_CONTACTO_COMPROBANTE} letras.`,
      };
    }
    if (camposConError.has("hora")) {
      return { error: "Revisá la hora. Si no la sabés, dejala vacía." };
    }
    return { error: "Revisá los datos: falta completar algo o hay un valor inválido." };
  }
  const {
    titulo,
    fecha,
    hora,
    lugar,
    ciudad,
    flyerUrl,
    linkEntradas,
    aliasTransferencia,
    titularTransferencia,
    contactoComprobante,
  } = datos.data;

  try {
    const recitalActual = idRecital
      ? await db.recital.findUnique({ where: { id: idRecital } })
      : null;
    if (idRecital && !recitalActual) return { error: "Ese recital ya no existe." };

    // Un flyer no puede ser de otro recital: al borrar ese otro,
    // se borraría también el de este.
    const flyerEnUsoPorOtro = await db.recital.count({
      where: { id: { not: idRecital ?? undefined }, flyerUrl },
    });
    if (flyerEnUsoPorOtro > 0) return { error: ERROR_GENERICO };

    // Si el flyer no cambió, ya se verificó cuando se subió.
    const flyerCambio = flyerUrl !== recitalActual?.flyerUrl;
    if (flyerCambio && !(await verificarArchivoSubido(flyerUrl, "flyer"))) {
      return { error: "El flyer no es válido. Subí otra imagen.", imagenRechazada: true };
    }

    const datosRecital = {
      titulo,
      fecha: new Date(`${fecha}T00:00:00Z`),
      hora,
      lugar,
      ciudad,
      flyerUrl,
      linkEntradas,
      aliasTransferencia,
      titularTransferencia,
      contactoComprobante,
    };
    if (recitalActual) {
      await db.recital.update({ where: { id: recitalActual.id }, data: datosRecital });
      // Recién después de guardar se borra el flyer reemplazado.
      if (flyerCambio) await borrarArchivos([recitalActual.flyerUrl]);
    } else {
      await db.recital.create({ data: datosRecital });
    }
  } catch (error) {
    console.error("Error al guardar un recital:", error);
    return { error: ERROR_GENERICO };
  }

  updateTag(ETIQUETA_AGENDA);
  // Va fuera del try porque redirect() funciona lanzando una excepción.
  redirect("/admin/agenda");
}

export type EstadoBorrarRecital = { error?: string };

export async function borrarRecital(
  _estadoAnterior: EstadoBorrarRecital,
  formulario: FormData,
): Promise<EstadoBorrarRecital> {
  await exigirAdmin();
  const id = esquemaIdRecital.safeParse(formulario.get("id"));
  if (!id.success) return { error: "No se pudo borrar." };

  try {
    const recitalBorrado = await db.recital.delete({ where: { id: id.data } });
    await borrarArchivos([recitalBorrado.flyerUrl]);
  } catch (error) {
    console.error("Error al borrar un recital:", error);
    return { error: "No se pudo borrar. Probá de nuevo en un rato." };
  }

  updateTag(ETIQUETA_AGENDA);
  return {};
}
