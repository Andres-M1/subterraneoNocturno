"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/auth";
import { borrarArchivos, verificarArchivoSubido } from "@/lib/blob";
import { db } from "@/lib/db";
import { ETIQUETA_NOTICIAS } from "@/lib/noticias";
import { esquemaIdNumero, esquemaNoticia, LARGO_MAXIMO_TEXTO_NOTICIA } from "@/lib/validaciones";

export type EstadoFormularioNoticia = {
  error?: string;
  // El servidor rechazó la imagen y la borró: el formulario tiene que volver a subirla.
  imagenRechazada?: boolean;
};

const ERROR_GENERICO = "No se pudo guardar. Probá de nuevo en un rato.";

// Mensajes según el campo que falló, para que se entienda qué corregir.
const MENSAJE_POR_CAMPO: Record<string, string> = {
  link: "El link tiene que ser una dirección completa que empiece con https://",
  texto: `El texto corto puede tener hasta ${LARGO_MAXIMO_TEXTO_NOTICIA} caracteres.`,
  fecha: "Revisá la fecha.",
};

// Los ids son uuid, igual que los de los números.
const esquemaIdNoticia = esquemaIdNumero;

export async function crearNoticia(
  _estadoAnterior: EstadoFormularioNoticia,
  formulario: FormData,
): Promise<EstadoFormularioNoticia> {
  return guardarNoticia(null, formulario);
}

export async function editarNoticia(
  _estadoAnterior: EstadoFormularioNoticia,
  formulario: FormData,
): Promise<EstadoFormularioNoticia> {
  await exigirAdmin();
  const id = esquemaIdNoticia.safeParse(formulario.get("id"));
  if (!id.success) return { error: ERROR_GENERICO };
  return guardarNoticia(id.data, formulario);
}

async function guardarNoticia(
  idNoticia: string | null,
  formulario: FormData,
): Promise<EstadoFormularioNoticia> {
  await exigirAdmin();

  const datos = esquemaNoticia.safeParse({
    titulo: formulario.get("titulo"),
    fecha: formulario.get("fecha"),
    texto: formulario.get("texto") ?? "",
    link: formulario.get("link") ?? "",
    imagenUrl: formulario.get("imagenUrl"),
    // Casilla: solo viene si está marcada.
    destacada: formulario.get("destacada") === "si",
  });
  if (!datos.success) {
    const campo = String(datos.error.issues[0]?.path[0] ?? "");
    return {
      error:
        MENSAJE_POR_CAMPO[campo] ?? "Revisá los datos: falta completar algo o hay un valor inválido.",
    };
  }
  const { imagenUrl, fecha, ...resto } = datos.data;
  const datosNoticia = { ...resto, imagenUrl, fecha: new Date(`${fecha}T00:00:00Z`) };

  try {
    const noticiaActual = idNoticia
      ? await db.noticia.findUnique({ where: { id: idNoticia } })
      : null;
    if (idNoticia && !noticiaActual) return { error: "Esa noticia ya no existe." };

    // Una imagen no puede ser de otra noticia: al borrar esa otra,
    // se borraría también la de esta.
    const imagenEnUsoPorOtra = await db.noticia.count({
      where: { id: { not: idNoticia ?? undefined }, imagenUrl },
    });
    if (imagenEnUsoPorOtra > 0) return { error: ERROR_GENERICO };

    // Si la imagen no cambió, ya se verificó cuando se subió.
    const imagenCambio = imagenUrl !== noticiaActual?.imagenUrl;
    if (imagenCambio && !(await verificarArchivoSubido(imagenUrl, "noticia"))) {
      return { error: "La imagen no es válida. Subí otra.", imagenRechazada: true };
    }

    if (noticiaActual) {
      await db.noticia.update({ where: { id: noticiaActual.id }, data: datosNoticia });
      // Recién después de guardar se borra la imagen reemplazada.
      if (imagenCambio) await borrarArchivos([noticiaActual.imagenUrl]);
    } else {
      await db.noticia.create({ data: datosNoticia });
    }
  } catch (error) {
    console.error("Error al guardar una noticia:", error);
    return { error: ERROR_GENERICO };
  }

  updateTag(ETIQUETA_NOTICIAS);
  // Va fuera del try porque redirect() funciona lanzando una excepción.
  redirect("/admin/noticias");
}

export type EstadoAccionNoticia = { error?: string };

export async function borrarNoticia(
  _estadoAnterior: EstadoAccionNoticia,
  formulario: FormData,
): Promise<EstadoAccionNoticia> {
  await exigirAdmin();
  const id = esquemaIdNoticia.safeParse(formulario.get("id"));
  if (!id.success) return { error: "No se pudo borrar." };

  try {
    const noticiaBorrada = await db.noticia.delete({ where: { id: id.data } });
    await borrarArchivos([noticiaBorrada.imagenUrl]);
  } catch (error) {
    console.error("Error al borrar una noticia:", error);
    return { error: "No se pudo borrar. Probá de nuevo en un rato." };
  }

  updateTag(ETIQUETA_NOTICIAS);
  return {};
}

// Destaca o saca del inicio desde la lista. Recibe el valor nuevo ("si" o
// "no"), no lo invierte: si se aprieta dos veces, queda igual.
export async function cambiarDestacada(
  _estadoAnterior: EstadoAccionNoticia,
  formulario: FormData,
): Promise<EstadoAccionNoticia> {
  await exigirAdmin();
  const id = esquemaIdNoticia.safeParse(formulario.get("id"));
  const valor = formulario.get("destacada");
  if (!id.success || (valor !== "si" && valor !== "no")) return { error: ERROR_GENERICO };

  try {
    await db.noticia.update({ where: { id: id.data }, data: { destacada: valor === "si" } });
  } catch (error) {
    console.error("Error al destacar una noticia:", error);
    return { error: ERROR_GENERICO };
  }

  updateTag(ETIQUETA_NOTICIAS);
  return {};
}
