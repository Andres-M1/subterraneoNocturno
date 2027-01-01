import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { buscarMensajes, limpiarContadoresLocales, MARCA_TEST } from "./apoyo/base";
import { expect, iniciarSesion, test } from "./apoyo/test";

const AVISO_ENVIADO = "¡Listo! Recibimos tu mensaje.";

async function completarContacto(page: Page, nombre: string) {
  await page.goto("/contacto");
  await page.getByLabel("Nombre", { exact: true }).fill(nombre);
  await page.getByLabel("Apellido").fill("Prueba");
  await page.getByLabel("País").fill("Argentina");
  await page.getByLabel("Mail").fill("prueba@example.com");
  await page.getByLabel("Mensaje").fill("Mensaje de prueba.");
}

test.beforeEach(limpiarContadoresLocales);

test("un mensaje válido se guarda y aparece en el panel", async ({ page }) => {
  const nombre = `${MARCA_TEST} ${randomUUID()}`;
  await completarContacto(page, nombre);
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByText(AVISO_ENVIADO)).toBeVisible();
  expect(await buscarMensajes(nombre)).toHaveLength(1);

  await iniciarSesion(page);
  await page.goto("/admin/mensajes");
  await page.getByRole("link", { name: `Abrir el mensaje de ${nombre} Prueba` }).click();
  await expect(page.getByRole("article").getByText("Mensaje de prueba.")).toBeVisible();
});

test("con el campo trampa completo no se guarda", async ({ page }) => {
  const nombre = `${MARCA_TEST} ${randomUUID()}`;
  await completarContacto(page, nombre);
  await page.locator('[name="sitio_web"]').fill("https://spam.example.com");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  // Responde lo mismo, para que el bot no se entere.
  await expect(page.getByText(AVISO_ENVIADO)).toBeVisible();
  expect(await buscarMensajes(nombre)).toHaveLength(0);
});
