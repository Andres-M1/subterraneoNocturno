import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// La CLI de Prisma no lee .env.local por su cuenta (Next.js sí).
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL },
});
