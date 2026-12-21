import { createHmac, timingSafeEqual } from "node:crypto";
import { compare } from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const COOKIE_SESION = "sesion";
const DURACION_SESION_SEGUNDOS = 8 * 60 * 60;

function leerVariable(nombre: string) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}`);
  return valor;
}

function firmar(texto: string) {
  const secreto = leerVariable("SESSION_SECRET");
  if (secreto.length < 32) {
    throw new Error("SESSION_SECRET debe tener al menos 32 caracteres");
  }
  return createHmac("sha256", secreto).update(texto).digest();
}

// La firma incluye el hash de la contraseña: al cambiarla,
// se invalidan todas las sesiones abiertas.
function firmarSesion(venceEn: string) {
  const hashGuardado = leerVariable("ADMIN_PASSWORD_HASH");
  return firmar(`sesion.${venceEn}.${hashGuardado}`);
}

export async function verificarCredenciales(usuario: string, clave: string) {
  // El hash se guarda en base64 porque Next.js interpreta los "$" de .env.local.
  const hash = Buffer.from(
    leerVariable("ADMIN_PASSWORD_HASH"),
    "base64",
  ).toString();
  // Siempre se comparan los dos datos, para que el tiempo de respuesta
  // no revele si el usuario existe.
  const claveCorrecta = await compare(clave, hash);
  const usuarioCorrecto = timingSafeEqual(
    firmar(usuario),
    firmar(leerVariable("ADMIN_USER")),
  );
  return claveCorrecta && usuarioCorrecto;
}

export function esSesionValida(valorCookie: string | undefined) {
  const [venceEn, firma, ...resto] = valorCookie?.split(".") ?? [];
  if (!venceEn || !firma || resto.length > 0) return false;

  const firmaRecibida = Buffer.from(firma, "base64url");
  const firmaEsperada = firmarSesion(venceEn);
  return (
    firmaRecibida.length === firmaEsperada.length &&
    timingSafeEqual(firmaRecibida, firmaEsperada) &&
    Number(venceEn) > Date.now()
  );
}

export async function crearSesion() {
  const venceEn = String(Date.now() + DURACION_SESION_SEGUNDOS * 1000);
  const firma = firmarSesion(venceEn).toString("base64url");
  (await cookies()).set(COOKIE_SESION, `${venceEn}.${firma}`, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: DURACION_SESION_SEGUNDOS,
  });
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE_SESION);
}

export async function esAdmin() {
  // La sesión se verifica en cada pedido, nunca al prerenderizar.
  await connection();
  return esSesionValida((await cookies()).get(COOKIE_SESION)?.value);
}

// Para páginas y server actions del admin. En rutas de API,
// usar esAdmin() y responder 401.
export async function exigirAdmin() {
  if (!(await esAdmin())) redirect("/admin/login");
}
