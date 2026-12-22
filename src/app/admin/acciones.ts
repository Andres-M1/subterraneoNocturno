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

export type EstadoFormularioNumero = { error?: string };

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
    pdfUrl: formulario.get("pdfUrl"),
    portadaUrl: formulario.get("portadaUrl"),
    linkDescarga: formulario.get("linkDescarga") ?? "",
  });
  if (!datos.success) {
    const fallaElLink = datos.error.issues.some(
      (problema) => problema.path[0] === "linkDescarga",
    );
    if (fallaElLink) {
      return {
        error: "El link de descarga tiene que ser un enlace https de drive.google.com.",
      };
    }
    return { error: "Revisá los datos: falta algo o hay un valor inválido." };
  }
  const { titulo, numero, fecha, descripcion, pdfUrl, portadaUrl, linkDescarga } =
    datos.data;

  try {
    const numeroActual = idNumero
      ? await db.numero.findUnique({ where: { id: idNumero } })
      : null;
    if (idNumero && !numeroActual) {
      return { error: "Ese número ya no existe." };
    }

    // Un archivo no puede pertenecer a otro número: al borrar ese otro,
    // se borraría también el de este.
    const archivosEnUsoPorOtro = await db.numero.count({
      where: {
        id: { not: idNumero ?? undefined },
        OR: [
          { pdfUrl: { in: [pdfUrl, portadaUrl] } },
          { portadaUrl: { in: [pdfUrl, portadaUrl] } },
        ],
      },
    });
    if (archivosEnUsoPorOtro > 0) return { error: ERROR_GENERICO };

    // Los archivos que no cambiaron ya se verificaron cuando se subieron.
    const pdfCambio = pdfUrl !== numeroActual?.pdfUrl;
    const portadaCambio = portadaUrl !== numeroActual?.portadaUrl;
    if (pdfCambio && !(await verificarArchivoSubido(pdfUrl, "pdf"))) {
      return { error: "El PDF no es válido. Subí otro archivo." };
    }
    if (portadaCambio && !(await verificarArchivoSubido(portadaUrl, "portada"))) {
      return { error: "La portada no es válida. Subí otra imagen." };
    }

    const datosNumero = {
      titulo,
      numero,
      fecha: new Date(`${fecha}T00:00:00Z`),
      descripcion,
      pdfUrl,
      portadaUrl,
      linkDescarga,
    };
    if (numeroActual) {
      await db.numero.update({ where: { id: numeroActual.id }, data: datosNumero });
      // Recién después de guardar se borran los archivos reemplazados.
      await borrarArchivos([
        ...(pdfCambio ? [numeroActual.pdfUrl] : []),
        ...(portadaCambio ? [numeroActual.portadaUrl] : []),
      ]);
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
  redirect("/admin");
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
    await borrarArchivos([numeroBorrado.pdfUrl, numeroBorrado.portadaUrl]);
  } catch (error) {
    console.error("Error al borrar un número:", error);
    return { error: "No se pudo borrar. Probá de nuevo en un rato." };
  }

  updateTag(ETIQUETA_NUMEROS);
  return {};
}
