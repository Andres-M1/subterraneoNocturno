import type { Page } from "@playwright/test";
import { MENU_PRINCIPAL } from "@/lib/sitio";
import { MARCA_TEST } from "./apoyo/base";
import { expect, test } from "./apoyo/test";

const SECCIONES = [...MENU_PRINCIPAL.map(({ href }) => href), "/notas"];
// Con un registro [TEST] cada una (ver crearContenidoDePrueba).
const DETALLES_DE_PRUEBA = ["/noticias", "/bandas", "/resenas", "/ilustradores", "/notas"];
const ANCHOS_CELULAR = [320, 360, 412];

// Textos, imágenes y controles que quedan fuera del ancho de la pantalla. Hace
// falta además del ancho de la página: .fondo-gastado recorta lo que sobresale
// (overflow-x: clip), así que un texto cortado no la ensancharía.
function contenidoCortado(page: Page) {
  return page.evaluate(() => {
    const pantalla = document.documentElement.clientWidth;
    const seSale = ({ left, right, width }: DOMRect) => width > 0 && (left < -1 || right > pantalla + 1);
    // No cuenta lo decorativo, los paneles cerrados ni lo que tiene su propio recorte.
    const noCuenta = (elemento: Element) => {
      if (elemento.closest('dialog, script, style, [aria-hidden="true"]')) return true;
      for (let actual: Element | null = elemento; actual; actual = actual.parentElement) {
        if (actual.matches(".fondo-gastado")) return false;
        if (getComputedStyle(actual).overflowX !== "visible") return true;
      }
      return false;
    };

    const cortados: string[] = [];
    const textos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (textos.nextNode()) {
      const texto = textos.currentNode;
      if (!texto.textContent?.trim() || noCuenta(texto.parentElement!)) continue;
      const rango = document.createRange();
      rango.selectNodeContents(texto);
      if ([...rango.getClientRects()].some(seSale)) cortados.push(`texto: ${texto.textContent.trim().slice(0, 60)}`);
    }
    for (const elemento of document.querySelectorAll("img, svg, a, button, input, textarea")) {
      if (seSale(elemento.getBoundingClientRect()) && !noCuenta(elemento)) {
        cortados.push(elemento.outerHTML.slice(0, 120));
      }
    }
    return cortados;
  });
}

async function comprobarPagina(page: Page) {
  await expect(page.locator("main h1, main h2").first()).toBeVisible();
  // Recorre la página, para que se carguen también las imágenes de abajo.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForLoadState("networkidle");
  const { contenido, pantalla } = await page.evaluate(() => ({
    contenido: document.documentElement.scrollWidth,
    pantalla: document.documentElement.clientWidth,
  }));
  // Con soft se informan todos los anchos, no solo el primero que falla.
  expect.soft(contenido, `ancho del contenido en ${pantalla} px`).toBeLessThanOrEqual(pantalla);
  expect.soft(await contenidoCortado(page), `contenido cortado en ${pantalla} px`).toEqual([]);
}

for (const seccion of SECCIONES) {
  test(`${seccion} abre sin errores ni desplazamiento horizontal`, async ({ page }) => {
    const respuesta = await page.goto(seccion);
    expect(respuesta?.status()).toBe(200);
    await comprobarPagina(page);
  });
}

for (const seccion of ["/numeros", ...DETALLES_DE_PRUEBA]) {
  test(`${seccion}: la página de detalle abre sin errores ni desplazamiento horizontal`, async ({ page }, info) => {
    await page.goto(seccion);
    await page.waitForLoadState("networkidle");
    let links = page.locator(`main a[href^="${seccion}/"]`);
    if (DETALLES_DE_PRUEBA.includes(seccion)) links = links.filter({ hasText: MARCA_TEST });
    const href = await links.first().getAttribute("href");

    const anchos = info.project.name === "celular" ? ANCHOS_CELULAR : [page.viewportSize()!.width];
    for (const ancho of anchos) {
      await test.step(`${ancho} px`, async () => {
        await page.setViewportSize({ width: ancho, height: 740 });
        const respuesta = await page.goto(href!);
        expect(respuesta?.status()).toBe(200);
        await comprobarPagina(page);
      });
    }
  });
}

// Con request no hay consola: el navegador anota el propio 404 como error.
for (const ruta of ["/esta-pagina-no-existe", "/bandas/00000000-0000-4000-8000-000000000000"]) {
  test(`${ruta} da 404`, async ({ request }) => {
    const respuesta = await request.get(ruta);
    expect(respuesta.status()).toBe(404);
    expect(await respuesta.text()).toContain("Página no encontrada");
  });
}
