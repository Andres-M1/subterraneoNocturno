import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Fuerza sslmode=verify-full (TLS con verificación del certificado y del host),
// pise lo que traiga la URL. Se hace acá y no en las variables de entorno
// porque `vercel env pull` las reescribe. Además, pg avisa que 'require'
// dejará de verificar el certificado en su próxima versión mayor.
function conSslVerificado(urlConexion: string) {
  const url = new URL(urlConexion);
  url.searchParams.set("sslmode", "verify-full");
  return url.href;
}

function crearCliente() {
  const urlConexion = process.env.SUBTERRANEO_DB_DATABASE_URL;
  if (!urlConexion) {
    throw new Error("Falta la variable de entorno SUBTERRANEO_DB_DATABASE_URL");
  }
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: conSslVerificado(urlConexion) }),
  });
}

// En desarrollo se reutiliza el cliente para que cada recarga
// no abra conexiones nuevas.
const globalConPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

export const db = globalConPrisma.prisma ?? crearCliente();

if (process.env.NODE_ENV !== "production") {
  globalConPrisma.prisma = db;
}
