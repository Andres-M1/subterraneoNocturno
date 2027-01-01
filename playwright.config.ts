import { defineConfig, devices } from "@playwright/test";
import { DIRECCION_SITIO } from "./tests/web/apoyo/entorno";

// Tests del navegador (npm run test:web). arranque.ts comprueba las
// protecciones, hace el build, abre el sitio en el puerto 3100 y limpia al final.
export default defineConfig({
  testDir: "tests/web",
  globalSetup: "./tests/web/apoyo/arranque.ts",
  // De a uno por vez: comparten la base y el límite de intentos.
  workers: 1,
  fullyParallel: false,
  forbidOnly: true,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: DIRECCION_SITIO,
    locale: "es-AR",
    timezoneId: "America/Argentina/Buenos_Aires",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "computadora", use: { ...devices["Desktop Chrome"] } },
    {
      name: "celular",
      testMatch: "secciones.spec.ts",
      use: { ...devices["Pixel 7"], viewport: { width: 360, height: 740 } },
    },
  ],
});
