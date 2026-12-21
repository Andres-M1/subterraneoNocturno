import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function crearCliente() {
  const urlConexion = process.env.SUBTERRANEO_DB_DATABASE_URL;
  if (!urlConexion) {
    throw new Error("Falta la variable de entorno SUBTERRANEO_DB_DATABASE_URL");
  }
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: urlConexion }),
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
