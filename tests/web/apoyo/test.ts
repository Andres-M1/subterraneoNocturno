import { test as base, expect, type Page } from "@playwright/test";
import { IMAGEN_INEXISTENTE, limpiarContadoresLocales } from "./base";
import { DIRECCION_SITIO } from "./entorno";

// Como el test de Playwright, pero en cada uno el navegador solo puede abrir
// el sitio local, y al final no tiene que haber errores.
export const test = base.extend<{ sinErrores: void }>({
  sinErrores: [
    async ({ page, context }, usar) => {
      const errores: string[] = [];

      await context.route(
        (url) => url.origin !== DIRECCION_SITIO && url.protocol.startsWith("http"),
        (pedido) => {
          errores.push(`Pedido fuera del sitio: ${new URL(pedido.request().url()).origin}`);
          return pedido.abort();
        },
      );
      page.on("pageerror", (error) => errores.push(`JavaScript: ${error.message}`));
      page.on("console", (mensaje) => {
        if (mensaje.type() !== "error") return;
        const { url } = mensaje.location();
        // Lo único que se tolera: el 404 de una imagen inventada.
        if (url.includes(IMAGEN_INEXISTENTE) && mensaje.text().includes("404")) return;
        errores.push(`Consola: ${mensaje.text()} (${url})`);
      });
      page.on("response", (respuesta) => {
        if (respuesta.status() >= 500) {
          errores.push(`Respuesta ${respuesta.status()}: ${respuesta.url()}`);
        }
      });

      await usar();
      expect(errores, "errores de la página").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export async function completarLogin(page: Page, clave: string) {
  await page.getByLabel("Usuario").fill(process.env.ADMIN_USER!);
  await page.getByLabel("Contraseña", { exact: true }).fill(clave);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
}

export async function iniciarSesion(page: Page) {
  await limpiarContadoresLocales();
  await page.goto("/admin/login");
  await completarLogin(page, process.env.PRUEBAS_CLAVE_ADMIN!);
  await expect(page).toHaveURL("/admin");
}
