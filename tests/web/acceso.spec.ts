import { createHmac } from "node:crypto";
import { readdirSync } from "node:fs";
import { completarLogin, expect, iniciarSesion, test } from "./apoyo/test";

// Todas las páginas del panel, sacadas de las carpetas: las nuevas se suman solas.
const PAGINAS_PANEL = readdirSync("src/app/admin/(panel)", { recursive: true, encoding: "utf8" })
  .filter((archivo) => archivo.endsWith("page.tsx"))
  .map((archivo) =>
    `/admin/${archivo}`.replace(/\/page\.tsx$/, "").replace("[id]", "00000000-0000-4000-8000-000000000000"),
  );

const PEDIDO_DE_SUBIDA = {
  type: "blob.generate-client-token",
  payload: { pathname: "flyers/flyer.webp", clientPayload: null, multipart: false },
};

test.describe("sin sesión", () => {
  test("todas las páginas del panel llevan al login", async ({ page }) => {
    expect(PAGINAS_PANEL.length).toBeGreaterThan(20);
    for (const pagina of PAGINAS_PANEL) {
      await test.step(pagina, async () => {
        await page.goto(pagina);
        await expect(page).toHaveURL("/admin/login");
      });
    }
  });

  test("/api/subida responde 401", async ({ request }) => {
    const respuesta = await request.post("/api/subida", { data: PEDIDO_DE_SUBIDA });
    expect(respuesta.status()).toBe(401);
  });
});

test("el servidor usa el token falso de Blob", async ({ page }) => {
  await iniciarSesion(page);
  // Solo pide el permiso: no sube nada. Va firmado con el token del servidor.
  const permiso = await page.evaluate(async (pedido) => {
    const respuesta = await fetch("/api/subida", { method: "POST", body: JSON.stringify(pedido) });
    return (await respuesta.json()).clientToken as string;
  }, PEDIDO_DE_SUBIDA);
  const [firma, datos] = Buffer.from(permiso.split("_")[4], "base64").toString().split(".");
  const firmaConElFalso = createHmac("sha256", process.env.BLOB_READ_WRITE_TOKEN!).update(datos).digest("hex");
  // Como sí o no, para que un error no muestre las firmas.
  expect(firma === firmaConElFalso).toBe(true);
});

test.describe("login", () => {
  test("con la contraseña incorrecta no entra", async ({ page }) => {
    await page.goto("/admin/login");
    await completarLogin(page, "esta-no-es-la-clave");
    await expect(page.getByText("Usuario o contraseña incorrectos.")).toBeVisible();
    await page.goto("/admin");
    await expect(page).toHaveURL("/admin/login");
  });

  test("el ojito muestra y oculta la contraseña", async ({ page }) => {
    await page.goto("/admin/login");
    const clave = page.getByLabel("Contraseña", { exact: true });
    await clave.fill("una-clave");
    await expect(clave).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Mostrar contraseña" }).click();
    await expect(clave).toHaveAttribute("type", "text");
    await expect(clave).toHaveValue("una-clave");
    await page.getByRole("button", { name: "Ocultar contraseña" }).click();
    await expect(clave).toHaveAttribute("type", "password");
  });

  test("con la correcta entra, y al cerrar sesión ya no", async ({ page }) => {
    await iniciarSesion(page);
    await expect(page.getByRole("link", { name: "Agregar recital" })).toBeVisible();
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL("/admin/login");
    await page.goto("/admin");
    await expect(page).toHaveURL("/admin/login");
  });
});
