"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { cerrarSesion, exigirAdmin } from "@/lib/auth";
import { borrarArchivos, verificarArchivoSubido } from "@/lib/blob";
import { db } from "@/lib/db";
import { ETIQUETA_NUMEROS } from "@/lib/numeros";
import { esquemaIdNumero, esquemaNumero } from "@/lib/validaciones";

export async function salir() {
  await cerrarSesion();
  redirect("/admin/login");
}

export type EstadoFormularioNumero = {
  error?: string;
  // El servidor rechazó la portada y la borró: el formulario tiene que volver a subirla.
  imagenRechazada?: boolean;
};

const ERROR_GENERICO = "No se pudo guardar. Probá de nuevo en un rato.";

export async function crearNumero(
  _estadoAnterior: EstadoFormularioNumero,
  formulario: FormData,
): Promise<EstadoFormularioNumero> {
  return guardarNumero(null, formulario);
}

export async function editarNumero(
  _estadoAnterior: EstadoFormularioNumero,
  formulario: FormData,
): Promise<EstadoFormularioNumero> {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse(formulario.get("id"));
  if (!id.success) return { error: ERROR_GENERICO };
  return guardarNumero(id.data, formulario);
}

async function guardarNumero(
  idNumero: string | null,
  formulario: FormData,
): Promise<EstadoFormularioNumero> {
  await exigirAdmin();

  const datos = esquemaNumero.safeParse({
    titulo: formulario.get("titulo"),
    numero: formulario.get("numero"),
    fecha: formulario.get("fecha"),
    descripcion: formulario.get("descripcion") ?? "",
    portadaUrl: formulario.get("portadaUrl"),
    linkCarpetaDrive: formulario.get("linkCarpetaDrive") ?? "",
    linkFlipbook: formulario.get("linkFlipbook") ?? "",
  });
  if (!datos.success) {
    const camposConError = new Set(
      datos.error.issues.map((problema) => problema.path[0]),
    );
    if (camposConError.has("linkCarpetaDrive")) {
      return {
        error:
          "Revisá el link de Google Drive: tiene que ser el link del PDF o de " +
          "la carpeta, copiado con el botón \"Compartir\" o \"Copiar vínculo\" de Drive.",
      };
    }
    if (camposConError.has("linkFlipbook")) {
      return {
        error:
          "Revisá el link del flipbook: tiene que ser un link de fliphtml5.com. " +
          "Si no tenés, dejalo vacío.",
      };
    }
    return { error: "Revisá los datos: falta algo o hay un valor inválido." };
  }
  const {
    titulo,
    numero,
    fecha,
    descripcion,
    portadaUrl,
    linkCarpetaDrive,
    linkFlipbook,
  } = datos.data;

  try {
    const numeroActual = idNumero
      ? await db.numero.findUnique({ where: { id: idNumero } })
      : null;
    if (idNumero && !numeroActual) {
      return { error: "Ese número ya no existe." };
    }

    // Una portada no puede pertenecer a otro número: al borrar ese otro,
    // se borraría también la de este.
    const portadaEnUsoPorOtro = await db.numero.count({
      where: { id: { not: idNumero ?? undefined }, portadaUrl },
    });
    if (portadaEnUsoPorOtro > 0) return { error: ERROR_GENERICO };

    // Si la portada no cambió, ya se verificó cuando se subió.
    const portadaCambio = portadaUrl !== numeroActual?.portadaUrl;
    if (portadaCambio && !(await verificarArchivoSubido(portadaUrl, "portada"))) {
      return { error: "La portada no es válida. Subí otra imagen.", imagenRechazada: true };
    }

    const datosNumero = {
      titulo,
      numero,
      fecha: new Date(`${fecha}T00:00:00Z`),
      descripcion,
      portadaUrl,
      linkCarpetaDrive,
      linkFlipbook,
    };
    if (numeroActual) {
      await db.numero.update({ where: { id: numeroActual.id }, data: datosNumero });
      // Recién después de guardar se borra la portada reemplazada.
      if (portadaCambio) await borrarArchivos([numeroActual.portadaUrl]);
    } else {
      await db.numero.create({ data: datosNumero });
    }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { error: `Ya existe el número ${numero}.` };
    }
    console.error("Error al guardar un número:", error);
    return { error: ERROR_GENERICO };
  }

  updateTag(ETIQUETA_NUMEROS);
  // Va fuera del try porque redirect() funciona lanzando una excepción.
  redirect("/admin/numeros");
}

export type EstadoBorrarNumero = { error?: string };

export async function borrarNumero(
  _estadoAnterior: EstadoBorrarNumero,
  formulario: FormData,
): Promise<EstadoBorrarNumero> {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse(formulario.get("id"));
  if (!id.success) return { error: "No se pudo borrar." };

  try {
    const numeroBorrado = await db.numero.delete({ where: { id: id.data } });
    // Si tenía un PDF viejo en Blob, no se borra ahora: los PDF que queden
    // se limpian todos juntos en el paso 2 de la migración.
    await borrarArchivos([numeroBorrado.portadaUrl]);
  } catch (error) {
    console.error("Error al borrar un número:", error);
    return { error: "No se pudo borrar. Probá de nuevo en un rato." };
  }

  updateTag(ETIQUETA_NUMEROS);
  return {};
}
