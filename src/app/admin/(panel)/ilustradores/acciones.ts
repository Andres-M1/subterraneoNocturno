"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { exigirAdmin } from "@/lib/auth";
import { borrarArchivos, verificarArchivoSubido } from "@/lib/blob";
import { db } from "@/lib/db";
import { ETIQUETA_ILUSTRADORES } from "@/lib/ilustradores";
import { normalizarNombreBanda } from "@/lib/nombres-bandas";
import { ETIQUETA_NOTAS } from "@/lib/notas";
import {
  NOMBRE_LINK_ILUSTRADOR,
  esquemaIdNumero,
  esquemaIlustrador,
} from "@/lib/validaciones";

export type EstadoFormularioIlustrador = {
  error?: string;
  // El servidor rechazó la imagen y la borró: el formulario tiene que volver a subirla.
  imagenRechazada?: boolean;
};

const ERROR_GENERICO = "No se pudo guardar. Probá de nuevo en un rato.";

// Los ids son uuid, igual que los de los números.
const esquemaIdIlustrador = esquemaIdNumero;

function mensajeIlustradorRepetido(nombreExistente: string) {
  return (
    `Ya existe un ilustrador llamado «${nombreExistente}». Si es el mismo, editá ese. ` +
    "Si es otro con el mismo nombre, agregale algo que lo distinga, por ejemplo el país."
  );
}

export async function crearIlustrador(
  _estadoAnterior: EstadoFormularioIlustrador,
  formulario: FormData,
): Promise<EstadoFormularioIlustrador> {
  return guardarIlustrador(null, formulario);
}

export async function editarIlustrador(
  _estadoAnterior: EstadoFormularioIlustrador,
  formulario: FormData,
): Promise<EstadoFormularioIlustrador> {
  await exigirAdmin();
  const id = esquemaIdIlustrador.safeParse(formulario.get("id"));
  if (!id.success) return { error: ERROR_GENERICO };
  return guardarIlustrador(id.data, formulario);
}

async function guardarIlustrador(
  idIlustrador: string | null,
  formulario: FormData,
): Promise<EstadoFormularioIlustrador> {
  await exigirAdmin();

  const datos = esquemaIlustrador.safeParse({
    nombre: formulario.get("nombre"),
    imagenUrl: formulario.get("imagenUrl"),
    pais: formulario.get("pais"),
    descripcion: formulario.get("descripcion"),
    linkInstagram: formulario.get("linkInstagram") ?? "",
    linkSitioWeb: formulario.get("linkSitioWeb") ?? "",
  });
  if (!datos.success) {
    const campoConError = datos.error.issues[0]?.path[0];
    if (typeof campoConError === "string" && campoConError in NOMBRE_LINK_ILUSTRADOR) {
      const nombreLink =
        NOMBRE_LINK_ILUSTRADOR[campoConError as keyof typeof NOMBRE_LINK_ILUSTRADOR];
      return {
        error: `Revisá el link de ${nombreLink}: copialo entero desde el navegador (empieza con https://). Si no hay, dejalo vacío.`,
      };
    }
    return { error: "Revisá los datos: falta completar algo o hay un valor inválido." };
  }
  const { imagenUrl, ...resto } = datos.data;
  const nombreNormalizado = normalizarNombreBanda(resto.nombre);

  try {
    const ilustradorActual = idIlustrador
      ? await db.ilustrador.findUnique({ where: { id: idIlustrador } })
      : null;
    if (idIlustrador && !ilustradorActual) return { error: "Ese ilustrador ya no existe." };

    // Aviso amable antes de intentar guardar un nombre repetido.
    const conMismoNombre = await db.ilustrador.findUnique({ where: { nombreNormalizado } });
    if (conMismoNombre && conMismoNombre.id !== idIlustrador) {
      return { error: mensajeIlustradorRepetido(conMismoNombre.nombre) };
    }

    // Una imagen no puede ser de otro ilustrador: al borrar ese otro,
    // se borraría también la de este.
    const imagenEnUsoPorOtro = await db.ilustrador.count({
      where: { id: { not: idIlustrador ?? undefined }, imagenUrl },
    });
    if (imagenEnUsoPorOtro > 0) return { error: ERROR_GENERICO };

    // Si la imagen no cambió, ya se verificó cuando se subió.
    const imagenCambio = imagenUrl !== ilustradorActual?.imagenUrl;
    if (imagenCambio && !(await verificarArchivoSubido(imagenUrl, "ilustrador"))) {
      return { error: "La imagen no es válida. Subí otra.", imagenRechazada: true };
    }

    const datosIlustrador = { ...resto, nombreNormalizado, imagenUrl };
    if (ilustradorActual) {
      await db.ilustrador.update({ where: { id: ilustradorActual.id }, data: datosIlustrador });
      // Recién después de guardar se borra la imagen reemplazada.
      if (imagenCambio) await borrarArchivos([ilustradorActual.imagenUrl]);
    } else {
      await db.ilustrador.create({ data: datosIlustrador });
    }
  } catch (error) {
    // Dos guardados casi al mismo tiempo: la base frena el repetido.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: mensajeIlustradorRepetido(resto.nombre) };
    }
    console.error("Error al guardar un ilustrador:", error);
    return { error: ERROR_GENERICO };
  }

  updateTag(ETIQUETA_ILUSTRADORES);
  // Va fuera del try porque redirect() funciona lanzando una excepción.
  redirect("/admin/ilustradores");
}

export type EstadoBorrarIlustrador = { error?: string };

// Sus notas no se borran: la base les quita el dueño (ON DELETE SET NULL)
// y quedan marcadas en el panel para reasignarlas.
export async function borrarIlustrador(
  _estadoAnterior: EstadoBorrarIlustrador,
  formulario: FormData,
): Promise<EstadoBorrarIlustrador> {
  await exigirAdmin();
  const id = esquemaIdIlustrador.safeParse(formulario.get("id"));
  if (!id.success) return { error: "No se pudo borrar." };

  try {
    const borrado = await db.ilustrador.delete({ where: { id: id.data } });
    await borrarArchivos([borrado.imagenUrl]);
  } catch (error) {
    console.error("Error al borrar un ilustrador:", error);
    return { error: "No se pudo borrar. Probá de nuevo en un rato." };
  }

  updateTag(ETIQUETA_ILUSTRADORES);
  updateTag(ETIQUETA_NOTAS);
  return {};
}
