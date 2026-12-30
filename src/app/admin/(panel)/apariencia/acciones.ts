"use server";

import { updateTag } from "next/cache";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ETIQUETA_TEMA, ID_APARIENCIA } from "@/lib/tema";
import { esquemaTema } from "@/lib/validaciones";

export type EstadoTema = { error?: string; guardado?: boolean };

// Guarda el tema elegido. Vale para todo el sitio, el panel y el login.
export async function cambiarTema(
  _estadoAnterior: EstadoTema,
  formulario: FormData,
): Promise<EstadoTema> {
  await exigirAdmin();
  const tema = esquemaTema.safeParse(formulario.get("tema"));
  if (!tema.success) return { error: "No se pudo cambiar. Probá de nuevo." };

  try {
    await db.apariencia.upsert({
      where: { id: ID_APARIENCIA },
      create: { id: ID_APARIENCIA, tema: tema.data },
      update: { tema: tema.data },
    });
  } catch (error) {
    console.error("Error al cambiar el tema:", error);
    return { error: "No se pudo cambiar. Probá de nuevo en un rato." };
  }

  updateTag(ETIQUETA_TEMA);
  return { guardado: true };
}
