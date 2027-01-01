import { randomUUID } from "node:crypto";
import { buscarRecital, crearRecitalDePrueba, imagenInexistente, MARCA_TEST } from "./apoyo/base";
import { expect, iniciarSesion, test } from "./apoyo/test";

const EN_30_DIAS = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

test("cargar la transferencia desde el panel y verla en la Agenda", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  // Antes de crear el recital, para que la Agenda quede en caché sin él.
  await page.goto("/agenda");
  await expect(page.getByRole("heading", { name: "Próximos recitales" })).toBeVisible();

  const titulo = `${MARCA_TEST} Recital ${randomUUID()}`;
  const flyerUrl = imagenInexistente("flyer");
  const { id } = await crearRecitalDePrueba({
    titulo,
    fecha: new Date(`${EN_30_DIAS}T00:00:00Z`),
    lugar: "Lugar de prueba",
    ciudad: "La Plata",
    flyerUrl,
  });

  const alias = page.getByLabel("Alias para transferir");
  const guardar = page.getByRole("button", { name: "Guardar cambios" });

  await test.step("completar los tres datos", async () => {
    await iniciarSesion(page);
    await page.goto(`/admin/agenda/${id}/editar`);
    await alias.fill("prueba.rock.2026");
    await page.getByLabel("A nombre de quién").fill("Persona de Prueba");
    await page.getByLabel("A quién mandar el comprobante").fill("@usuario_de_prueba");
    await guardar.click();
    await expect(page).toHaveURL("/admin/agenda");
    expect((await buscarRecital(id))?.flyerUrl).toBe(flyerUrl);
  });

  await test.step("verlos en la Agenda y copiar el alias", async () => {
    await page.goto("/agenda");
    const tarjeta = page.getByRole("article").filter({ hasText: titulo });
    await expect(tarjeta.getByText("prueba.rock.2026", { exact: true })).toBeVisible();
    await expect(tarjeta.getByText("A nombre de Persona de Prueba")).toBeVisible();
    await expect(tarjeta.getByRole("link", { name: "@usuario_de_prueba" })).toHaveAttribute(
      "href",
      "https://www.instagram.com/usuario_de_prueba/",
    );
    await tarjeta.getByRole("button", { name: "Copiar alias" }).click();
    await expect(tarjeta.getByText("Copiado", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("prueba.rock.2026");
  });

  await test.step("borrar solo el alias da un error claro y no guarda", async () => {
    await page.goto(`/admin/agenda/${id}/editar`);
    await alias.fill("");
    await guardar.click();
    await expect(
      page.getByText(
        "Pusiste a nombre de quién está y a quién mandar el comprobante, pero falta el alias. Completalo o borrá esos dos datos.",
      ),
    ).toBeVisible();
    expect((await buscarRecital(id))?.aliasTransferencia).toBe("prueba.rock.2026");
  });
});
