"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { exigirAdmin } from "@/lib/auth";
import { ETIQUETA_BANDAS } from "@/lib/bandas";
import { borrarArchivos, verificarArchivoSubido } from "@/lib/blob";
import { db } from "@/lib/db";
import { normalizarNombreBanda } from "@/lib/nombres-bandas";
import { ETIQUETA_NOTAS } from "@/lib/notas";
import { NOMBRE_LINK_BANDA, esquemaBanda, esquemaIdNumero } from "@/lib/validaciones";

export type EstadoFormularioBanda = {
  error?: string;
  // El servidor rechazó la imagen y la borró: el formulario tiene que volver a subirla.
  imagenRechazada?: boolean;
};

const ERROR_GENERICO = "No se pudo guardar. Probá de nuevo en un rato.";

// Los ids son uuid, igual que los de los números.
const esquemaIdBanda = esquemaIdNumero;

function mensajeBandaRepetida(nombreExistente: string) {
  return (
    `Ya existe una banda llamada «${nombreExistente}». Si es la misma, editá esa. ` +
    "Si es otra con el mismo nombre, agregale algo que la distinga, por ejemplo el país."
  );
}

export async function crearBanda(
  _estadoAnterior: EstadoFormularioBanda,
  formulario: FormData,
): Promise<EstadoFormularioBanda> {
  return guardarBanda(null, formulario);
}

export async function editarBanda(
  _estadoAnterior: EstadoFormularioBanda,
  formulario: FormData,
): Promise<EstadoFormularioBanda> {
  await exigirAdmin();
  const id = esquemaIdBanda.safeParse(formulario.get("id"));
  if (!id.success) return { error: ERROR_GENERICO };
  return guardarBanda(id.data, formulario);
}

async function guardarBanda(
  idBanda: string | null,
  formulario: FormData,
): Promise<EstadoFormularioBanda> {
  await exigirAdmin();

  const datos = esquemaBanda.safeParse({
    nombre: formulario.get("nombre"),
    imagenUrl: formulario.get("imagenUrl"),
    pais: formulario.get("pais"),
    genero: formulario.get("genero"),
    descripcion: formulario.get("descripcion"),
    linkInstagram: formulario.get("linkInstagram") ?? "",
    linkBandcamp: formulario.get("linkBandcamp") ?? "",
    linkSpotify: formulario.get("linkSpotify") ?? "",
    linkYoutube: formulario.get("linkYoutube") ?? "",
    linkSitioWeb: formulario.get("linkSitioWeb") ?? "",
  });
  if (!datos.success) {
    const campoConError = datos.error.issues[0]?.path[0];
    if (typeof campoConError === "string" && campoConError in NOMBRE_LINK_BANDA) {
      const nombreLink = NOMBRE_LINK_BANDA[campoConError as keyof typeof NOMBRE_LINK_BANDA];
      return {
        error: `Revisá el link de ${nombreLink}: copialo entero desde el navegador (empieza con https://). Si no hay, dejalo vacío.`,
      };
    }
    return { error: "Revisá los datos: falta completar algo o hay un valor inválido." };
  }
  const { imagenUrl, ...resto } = datos.data;
  const nombreNormalizado = normalizarNombreBanda(resto.nombre);

  try {
    const bandaActual = idBanda ? await db.banda.findUnique({ where: { id: idBanda } }) : null;
    if (idBanda && !bandaActual) return { error: "Esa banda ya no existe." };

    // Aviso amable antes de intentar guardar un nombre repetido.
    const bandaConMismoNombre = await db.banda.findUnique({ where: { nombreNormalizado } });
    if (bandaConMismoNombre && bandaConMismoNombre.id !== idBanda) {
      return { error: mensajeBandaRepetida(bandaConMismoNombre.nombre) };
    }

    // Una imagen no puede ser de otra banda: al borrar esa otra,
    // se borraría también la de esta.
    const imagenEnUsoPorOtra = await db.banda.count({
      where: { id: { not: idBanda ?? undefined }, imagenUrl },
    });
    if (imagenEnUsoPorOtra > 0) return { error: ERROR_GENERICO };

    // Si la imagen no cambió, ya se verificó cuando se subió.
    const imagenCambio = imagenUrl !== bandaActual?.imagenUrl;
    if (imagenCambio && !(await verificarArchivoSubido(imagenUrl, "banda"))) {
      return { error: "La imagen no es válida. Subí otra.", imagenRechazada: true };
    }

    const datosBanda = { ...resto, nombreNormalizado, imagenUrl };
    if (bandaActual) {
      await db.banda.update({ where: { id: bandaActual.id }, data: datosBanda });
      // Recién después de guardar se borra la imagen reemplazada.
      if (imagenCambio) await borrarArchivos([bandaActual.imagenUrl]);
    } else {
      await db.banda.create({ data: datosBanda });
    }
  } catch (error) {
    // Dos guardados casi al mismo tiempo: la base frena el repetido.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: mensajeBandaRepetida(resto.nombre) };
    }
    console.error("Error al guardar una banda:", error);
    return { error: ERROR_GENERICO };
  }

  updateTag(ETIQUETA_BANDAS);
  // Va fuera del try porque redirect() funciona lanzando una excepción.
  redirect("/admin/bandas");
}

export type EstadoBorrarBanda = { error?: string };

// Sus notas no se borran: la base les quita el dueño (ON DELETE SET NULL)
// y quedan marcadas en el panel para reasignarlas.
export async function borrarBanda(
  _estadoAnterior: EstadoBorrarBanda,
  formulario: FormData,
): Promise<EstadoBorrarBanda> {
  await exigirAdmin();
  const id = esquemaIdBanda.safeParse(formulario.get("id"));
  if (!id.success) return { error: "No se pudo borrar." };

  try {
    const bandaBorrada = await db.banda.delete({ where: { id: id.data } });
    await borrarArchivos([bandaBorrada.imagenUrl]);
  } catch (error) {
    console.error("Error al borrar una banda:", error);
    return { error: "No se pudo borrar. Probá de nuevo en un rato." };
  }

  updateTag(ETIQUETA_BANDAS);
  updateTag(ETIQUETA_NOTAS);
  return {};
}
