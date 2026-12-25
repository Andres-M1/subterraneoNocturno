"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/auth";
import { borrarArchivos, verificarArchivoSubido } from "@/lib/blob";
import { db } from "@/lib/db";
import { ETIQUETA_NOTAS } from "@/lib/notas";
import { MAXIMO_PAGINAS_NOTA, esquemaIdNumero, esquemaNota } from "@/lib/validaciones";

export type EstadoFormularioNota = {
  error?: string;
  // Páginas que el servidor rechazó y borró: el formulario tiene que volver a subirlas.
  paginasRechazadas?: string[];
};

const ERROR_GENERICO = "No se pudo guardar. Probá de nuevo en un rato.";

// Los ids son uuid, igual que los de los números.
const esquemaIdNota = esquemaIdNumero;

export async function crearNota(
  _estadoAnterior: EstadoFormularioNota,
  formulario: FormData,
): Promise<EstadoFormularioNota> {
  return guardarNota(null, formulario);
}

export async function editarNota(
  _estadoAnterior: EstadoFormularioNota,
  formulario: FormData,
): Promise<EstadoFormularioNota> {
  await exigirAdmin();
  const id = esquemaIdNota.safeParse(formulario.get("id"));
  if (!id.success) return { error: ERROR_GENERICO };
  return guardarNota(id.data, formulario);
}

function mensajeDeError(campo: unknown) {
  switch (campo) {
    case "texto":
      return "La nota está vacía: escribí un texto, agregá páginas o las dos cosas.";
    case "paginasUrls":
      return `Puede tener hasta ${MAXIMO_PAGINAS_NOTA} páginas. Quitá alguna.`;
    case "tipoDuenio":
    case "idDuenio":
      return "Elegí a qué ilustrador o banda pertenece la nota.";
    case "fecha":
      return "Revisá la fecha.";
    default:
      return "Revisá los datos: falta completar algo o hay un valor inválido.";
  }
}

async function guardarNota(
  idNota: string | null,
  formulario: FormData,
): Promise<EstadoFormularioNota> {
  await exigirAdmin();

  const datos = esquemaNota.safeParse({
    titulo: formulario.get("titulo"),
    fecha: formulario.get("fecha"),
    autor: formulario.get("autor") ?? "",
    tipoDuenio: formulario.get("tipoDuenio"),
    idDuenio: formulario.get("idDuenio"),
    texto: formulario.get("texto") ?? "",
    // En el orden en que las dejó el admin.
    paginasUrls: formulario.getAll("paginasUrls"),
  });
  if (!datos.success) return { error: mensajeDeError(datos.error.issues[0]?.path[0]) };
  const { titulo, fecha, autor, texto, paginasUrls, tipoDuenio, idDuenio } = datos.data;

  try {
    const notaActual = idNota ? await db.nota.findUnique({ where: { id: idNota } }) : null;
    if (idNota && !notaActual) return { error: "Esa nota ya no existe." };

    const duenioExiste =
      tipoDuenio === "ilustrador"
        ? await db.ilustrador.count({ where: { id: idDuenio } })
        : await db.banda.count({ where: { id: idDuenio } });
    if (!duenioExiste) {
      return { error: "Ese ilustrador o esa banda ya no existe. Elegí otro." };
    }

    // Las páginas que ya tenía se verificaron cuando se subieron.
    const paginasAnteriores = notaActual?.paginasUrls ?? [];
    const paginasNuevas = paginasUrls.filter((url) => !paginasAnteriores.includes(url));

    // Una página no puede ser de otra nota: al borrar esa otra,
    // se borraría también la de esta.
    if (paginasNuevas.length > 0) {
      const enUsoPorOtra = await db.nota.count({
        where: { id: { not: idNota ?? undefined }, paginasUrls: { hasSome: paginasNuevas } },
      });
      if (enUsoPorOtra > 0) return { error: ERROR_GENERICO };
    }

    const paginasRechazadas: string[] = [];
    for (const url of paginasNuevas) {
      if (!(await verificarArchivoSubido(url, "nota"))) paginasRechazadas.push(url);
    }
    if (paginasRechazadas.length > 0) {
      const numeros = paginasRechazadas.map((url) => paginasUrls.indexOf(url) + 1).join(", ");
      return {
        error: `${paginasRechazadas.length === 1 ? "La página" : "Las páginas"} ${numeros} no ${
          paginasRechazadas.length === 1 ? "es válida" : "son válidas"
        }. Probá de nuevo; si sigue fallando, ${
          paginasRechazadas.length === 1 ? "subila" : "subilas"
        } como captura de pantalla.`,
        paginasRechazadas,
      };
    }

    const datosNota = {
      titulo,
      fecha: new Date(`${fecha}T00:00:00Z`),
      autor,
      texto,
      paginasUrls,
      // Siempre de uno solo: el otro queda vacío.
      ilustradorId: tipoDuenio === "ilustrador" ? idDuenio : null,
      bandaId: tipoDuenio === "banda" ? idDuenio : null,
    };
    if (notaActual) {
      await db.nota.update({ where: { id: notaActual.id }, data: datosNota });
      // Recién después de guardar se borran las páginas quitadas.
      await borrarArchivos(paginasAnteriores.filter((url) => !paginasUrls.includes(url)));
    } else {
      await db.nota.create({ data: datosNota });
    }
  } catch (error) {
    console.error("Error al guardar una nota:", error);
    return { error: ERROR_GENERICO };
  }

  updateTag(ETIQUETA_NOTAS);
  // Va fuera del try porque redirect() funciona lanzando una excepción.
  redirect("/admin/notas");
}

export type EstadoBorrarNota = { error?: string };

export async function borrarNota(
  _estadoAnterior: EstadoBorrarNota,
  formulario: FormData,
): Promise<EstadoBorrarNota> {
  await exigirAdmin();
  const id = esquemaIdNota.safeParse(formulario.get("id"));
  if (!id.success) return { error: "No se pudo borrar." };

  try {
    const notaBorrada = await db.nota.delete({ where: { id: id.data } });
    await borrarArchivos(notaBorrada.paginasUrls);
  } catch (error) {
    console.error("Error al borrar una nota:", error);
    return { error: "No se pudo borrar. Probá de nuevo en un rato." };
  }

  updateTag(ETIQUETA_NOTAS);
  return {};
}
