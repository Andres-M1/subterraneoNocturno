"use server";

import { redirect } from "next/navigation";
import { crearSesion, verificarCredenciales } from "@/lib/auth";
import { borrarIntentos, obtenerIp, registrarIntento } from "@/lib/limite-login";
import { esquemaLogin } from "@/lib/validaciones";

export type EstadoLogin = { error?: string; usuario?: string };

export async function iniciarSesion(
  _estadoAnterior: EstadoLogin,
  formulario: FormData,
): Promise<EstadoLogin> {
  const datos = esquemaLogin.safeParse({
    usuario: formulario.get("usuario"),
    clave: formulario.get("clave"),
  });
  if (!datos.success) {
    return { error: "Usuario o contraseña incorrectos." };
  }
  const { usuario, clave } = datos.data;

  try {
    const ip = await obtenerIp();
    if (!(await registrarIntento(ip))) {
      return {
        error: "Hubo demasiados intentos. Esperá 15 minutos y probá de nuevo.",
        usuario,
      };
    }
    if (!(await verificarCredenciales(usuario, clave))) {
      return { error: "Usuario o contraseña incorrectos.", usuario };
    }
    await borrarIntentos(ip);
    await crearSesion();
  } catch (error) {
    // El detalle queda solo en los registros del servidor.
    console.error("Error al iniciar sesión:", error);
    return { error: "No pudimos iniciar la sesión. Probá más tarde.", usuario };
  }
  // Va fuera del try porque redirect() funciona lanzando una excepción.
  redirect("/admin");
}
