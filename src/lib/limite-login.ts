import { headers } from "next/headers";
import { db } from "@/lib/db";

const MAXIMO_INTENTOS = 5;
const VENTANA_MILISEGUNDOS = 15 * 60 * 1000;

// Una conexión IPv6 suele controlar un bloque /64 entero,
// así que se limita el bloque y no cada dirección.
function agruparIp(ip: string) {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [inicio, final] = ip.split("::");
  const grupos = inicio ? inicio.split(":") : [];
  if (final !== undefined) {
    const gruposFinales = final ? final.split(":") : [];
    while (grupos.length + gruposFinales.length < 8) grupos.push("0");
    grupos.push(...gruposFinales);
  }
  return grupos.slice(0, 4).join(":");
}

// Vercel sobrescribe x-forwarded-for, así que el visitante no puede falsearlo.
export async function obtenerIp() {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim();
  return agruparIp(ip || "desconocida");
}

// Cuenta el intento antes de revisar la contraseña, para que varios pedidos
// simultáneos no puedan saltear el límite.
// También lo usa Contacto, con otra clave ("contacto:<ip>") y otros valores.
// Cada fila guarda su propio vencimiento, así que las dos ventanas no se
// mezclan, y como las claves son distintas, una nunca bloquea a la otra.
export async function registrarIntento(
  clave: string,
  maximoIntentos = MAXIMO_INTENTOS,
  ventanaMilisegundos = VENTANA_MILISEGUNDOS,
) {
  const ahora = new Date();
  // Solo borra las filas ya vencidas, sean del login o de Contacto.
  await db.intentoLogin.deleteMany({ where: { venceEn: { lte: ahora } } });
  const { cantidad } = await db.intentoLogin.upsert({
    where: { ip: clave },
    create: {
      ip: clave,
      cantidad: 1,
      venceEn: new Date(ahora.getTime() + ventanaMilisegundos),
    },
    update: { cantidad: { increment: 1 } },
  });
  return cantidad <= maximoIntentos;
}

export async function borrarIntentos(ip: string) {
  await db.intentoLogin.deleteMany({ where: { ip } });
}
