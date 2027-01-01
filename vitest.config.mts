import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Tests de las reglas (npm test): sin base, sin internet y sin leer .env.local.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["tests/reglas/**/*.test.ts"],
    setupFiles: ["tests/reglas/apoyo/sin-conexiones.ts"],
  },
});
