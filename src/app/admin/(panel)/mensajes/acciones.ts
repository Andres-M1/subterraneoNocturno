"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { esquemaIdNumero } from "@/lib/validaciones";

// Los ids son uuid, igual que los de los números.
const esquemaIdMensaje = esquemaIdNumero;

export type EstadoAccionMensaje = { error?: string };

// La llama la pantalla del mensaje apenas se abre (no al armarla en el
// servidor: Next precarga los links y marcaría mensajes que nadie abrió).
export async function marcarLeido(id: string) {
  await exigirAdmin();
  const idValido = esquemaIdMensaje.safeParse(id);
  if (!idValido.success) return;

  try {
    const { count } = await db.mensaje.updateMany({
      where: { id: idValido.data, leido: false },
      data: { leido: true },
    });
    // Actualiza el número de no leídos del menú.
    if (count > 0) refresh();
  } catch (error) {
    console.error("Error al marcar un mensaje como leído:", error);
  }
}

// Vuelve a la lista: si se quedara en el mensaje abierto, se marcaría leído otra vez.
export async function marcarNoLeido(
  _estadoAnterior: EstadoAccionMensaje,
  formulario: FormData,
): Promise<EstadoAccionMensaje> {
  await exigirAdmin();
  const id = esquemaIdMensaje.safeParse(formulario.get("id"));
  if (!id.success) return { error: "No se pudo cambiar." };

  try {
    await db.mensaje.update({ where: { id: id.data }, data: { leido: false } });
  } catch (error) {
    console.error("Error al marcar un mensaje como no leído:", error);
    return { error: "No se pudo cambiar. Probá de nuevo en un rato." };
  }

  // El menú (en el layout) también muestra el número de no leídos.
  revalidatePath("/admin", "layout");
  redirect("/admin/mensajes");
}

export async function borrarMensaje(
  _estadoAnterior: EstadoAccionMensaje,
  formulario: FormData,
): Promise<EstadoAccionMensaje> {
  await exigirAdmin();
  const id = esquemaIdMensaje.safeParse(formulario.get("id"));
  if (!id.success) return { error: "No se pudo borrar." };

  try {
    await db.mensaje.delete({ where: { id: id.data } });
  } catch (error) {
    console.error("Error al borrar un mensaje:", error);
    return { error: "No se pudo borrar. Probá de nuevo en un rato." };
  }

  revalidatePath("/admin", "layout");
  redirect("/admin/mensajes");
}
