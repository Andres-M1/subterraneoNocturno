"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/auth";
import { borrarArchivos, verificarArchivoSubido } from "@/lib/blob";
import { db } from "@/lib/db";
import { ETIQUETA_RESENAS } from "@/lib/resenas";
import { esquemaIdNumero, esquemaResena, mensajeAnioInvalido } from "@/lib/validaciones";

export type EstadoFormularioResena = {
  error?: string;
  // El servidor rechazó la imagen y la borró: el formulario tiene que volver a subirla.
  imagenRechazada?: boolean;
};

const ERROR_GENERICO = "No se pudo guardar. Probá de nuevo en un rato.";

// Los ids son uuid, igual que los de los números.
const esquemaIdResena = esquemaIdNumero;

export async function crearResena(
  _estadoAnterior: EstadoFormularioResena,
  formulario: FormData,
): Promise<EstadoFormularioResena> {
  return guardarResena(null, formulario);
}

export async function editarResena(
  _estadoAnterior: EstadoFormularioResena,
  formulario: FormData,
): Promise<EstadoFormularioResena> {
  await exigirAdmin();
  const id = esquemaIdResena.safeParse(formulario.get("id"));
  if (!id.success) return { error: ERROR_GENERICO };
  return guardarResena(id.data, formulario);
}

async function guardarResena(
  idResena: string | null,
  formulario: FormData,
): Promise<EstadoFormularioResena> {
  await exigirAdmin();

  const datos = esquemaResena.safeParse({
    banda: formulario.get("banda"),
    disco: formulario.get("disco"),
    anio: formulario.get("anio"),
    pais: formulario.get("pais"),
    imagenUrl: formulario.get("imagenUrl"),
  });
  if (!datos.success) {
    if (datos.error.issues[0]?.path[0] === "anio") return { error: mensajeAnioInvalido() };
    return { error: "Revisá los datos: falta completar algo o hay un valor inválido." };
  }
  const { imagenUrl } = datos.data;

  try {
    const resenaActual = idResena
      ? await db.resena.findUnique({ where: { id: idResena } })
      : null;
    if (idResena && !resenaActual) return { error: "Esa reseña ya no existe." };

    // Una imagen no puede ser de otra reseña: al borrar esa otra,
    // se borraría también la de esta.
    const imagenEnUsoPorOtra = await db.resena.count({
      where: { id: { not: idResena ?? undefined }, imagenUrl },
    });
    if (imagenEnUsoPorOtra > 0) return { error: ERROR_GENERICO };

    // Si la imagen no cambió, ya se verificó cuando se subió.
    const imagenCambio = imagenUrl !== resenaActual?.imagenUrl;
    if (imagenCambio && !(await verificarArchivoSubido(imagenUrl, "resena"))) {
      return { error: "La imagen no es válida. Subí otra.", imagenRechazada: true };
    }

    if (resenaActual) {
      await db.resena.update({ where: { id: resenaActual.id }, data: datos.data });
      // Recién después de guardar se borra la imagen reemplazada.
      if (imagenCambio) await borrarArchivos([resenaActual.imagenUrl]);
    } else {
      await db.resena.create({ data: datos.data });
    }
  } catch (error) {
    console.error("Error al guardar una reseña:", error);
    return { error: ERROR_GENERICO };
  }

  updateTag(ETIQUETA_RESENAS);
  // Va fuera del try porque redirect() funciona lanzando una excepción.
  redirect("/admin/resenas");
}

export type EstadoBorrarResena = { error?: string };

export async function borrarResena(
  _estadoAnterior: EstadoBorrarResena,
  formulario: FormData,
): Promise<EstadoBorrarResena> {
  await exigirAdmin();
  const id = esquemaIdResena.safeParse(formulario.get("id"));
  if (!id.success) return { error: "No se pudo borrar." };

  try {
    const resenaBorrada = await db.resena.delete({ where: { id: id.data } });
    await borrarArchivos([resenaBorrada.imagenUrl]);
  } catch (error) {
    console.error("Error al borrar una reseña:", error);
    return { error: "No se pudo borrar. Probá de nuevo en un rato." };
  }

  updateTag(ETIQUETA_RESENAS);
  return {};
}
